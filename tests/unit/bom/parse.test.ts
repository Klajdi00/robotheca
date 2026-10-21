import { describe, expect, it } from "vitest";
import {
  bomFormatOf,
  cellNumber,
  decodeBomBytes,
  MAX_BOM_BYTES,
  parseBom,
  proseTotal,
  statedTotalIn,
} from "@/lib/bom";

const md = (...lines: string[]) => lines.join("\n");

function read(
  text: string,
  format: "csv" | "markdown" = "markdown",
  tables?: number[],
) {
  const result = parseBom(text, format, { tables });
  if (!result.ok) throw new Error(`expected a BOM, got ${result.reason}`);
  return result;
}

describe("Markdown parts tables", () => {
  const regions = md(
    "## Parts",
    "| Part | Amount | Unit Cost (US) | Buy US | Unit Cost (EU) | Buy EU |",
    "| --- | --- | --- | --- | --- | --- |",
    "| STS3215 Servo **<sup>[2](#note)</sup>** | 6 | $13.89 | [Alibaba](https://alibaba.com/a) | €12.2 | [Alibaba](https://alibaba.com/eu) |",
    "| Motor Control Board | 1 | $10.6 | [Amazon](https://amazon.com/b) | €11,40 | [Amazon](https://amazon.fr/b) |",
    "| **Total** | | **$93.94** | | **€84.6** | |",
  );

  it("reads names, quantities, EUR prices and both supplier links", () => {
    const { lines } = read(regions);
    expect(lines).toEqual([
      {
        position: 1,
        name: "STS3215 Servo",
        category: "MOTORS",
        quantity: 6,
        unitPrice: 12.2,
        currency: "EUR",
        supplier: "Alibaba",
        supplierUrl: "https://alibaba.com/a",
        euSupplierUrl: "https://alibaba.com/eu",
        section: "Parts",
      },
      {
        position: 2,
        name: "Motor Control Board",
        category: "ELECTRONICS",
        quantity: 1,
        unitPrice: 11.4,
        currency: "EUR",
        supplier: "Amazon",
        supplierUrl: "https://amazon.com/b",
        euSupplierUrl: "https://amazon.fr/b",
        section: "Parts",
      },
    ]);
  });

  it("prefers a column with a known currency, and leaves out unknown ones", () => {
    const { lines } = read(
      md(
        "| Part | Qty | Price | Cost (RMB) |",
        "|-|-|-|-|",
        "| Servo | 2 | 13.5 | ¥90 |",
        "| Board | 1 | 4 | |",
      ),
    );
    expect(lines[0]).toMatchObject({ unitPrice: 90, currency: "CNY" });
    // The RMB cell is empty and "Price" has no currency: no price at all.
    expect(lines[1]).not.toHaveProperty("unitPrice");
    expect(lines[1]).not.toHaveProperty("currency");
  });

  it("reads 'Reference Price' columns, currency codes and links in other cells", () => {
    const { lines } = read(
      md(
        "| Name | Specification / Model | Quantity | Reference Price | Notes |",
        "|-|-|-|-|-|",
        "| Brushless motor | DM4310 | 4 | 120 $/unit | [SeeedStudio](https://seeed.example/m) |",
        "| Hex Nut | M3 | 2 | 2.10 CNY | |",
      ),
    );
    expect(lines[0]).toMatchObject({
      name: "Brushless motor",
      quantity: 4,
      unitPrice: 120,
      currency: "USD",
      supplier: "SeeedStudio",
      supplierUrl: "https://seeed.example/m",
    });
    expect(lines[1]).toMatchObject({ unitPrice: 2.1, currency: "CNY" });
    expect(lines[1]).not.toHaveProperty("supplierUrl");
  });

  it("leaves out prices whose currency the file does not give", () => {
    const { lines } = read(
      md(
        "| Part | Qty | Price |",
        "|-|-|-|",
        "| Servo | 2 | 13.5 |",
        "| Board | 1 | ¥15 |",
      ),
    );
    // A bare number, and "¥" alone (yuan or yen).
    for (const line of lines) {
      expect(line).not.toHaveProperty("unitPrice");
      expect(line).not.toHaveProperty("currency");
    }
  });

  it("every priced line has a currency", () => {
    for (const line of read(regions).lines) {
      expect(line.unitPrice).toBeDefined();
      expect(line.currency).toBeDefined();
    }
  });

  it("uses USD when there is no EUR column, and keeps the currency", () => {
    const { lines } = read(
      md("| Item | Qty | Price (USD) |", "|-|-|-|", "| Battery | 1 | 32.99 |"),
    );
    expect(lines[0]).toMatchObject({ unitPrice: 32.99, currency: "USD" });
  });

  it("never converts or invents prices: ranges and n/a stay empty", () => {
    const { lines } = read(
      md(
        "| Part | Amount | Unit Cost (EU) |",
        "|---|---|---|",
        "| Servo | 2 | 57-61€ |",
        "| Clamp | 1 | n/a |",
        "| Cage | 1 | $xx |",
      ),
    );
    for (const line of lines) {
      expect(line.unitPrice).toBeUndefined();
      expect(line.currency).toBeUndefined();
    }
  });

  it("accepts one-dash separator rows", () => {
    const { lines } = read(
      md("| Part | Amount |", "| - | - |", "| Wheel | 3 |"),
    );
    expect(lines[0]).toMatchObject({ name: "Wheel", quantity: 3 });
  });

  it("reads several tables as sections of one list", () => {
    const result = read(
      md(
        "## Screws",
        "| Diameter / Type | Length | Quantity | Description |",
        "| :--- | :--- | :--- | :--- |",
        "| M3 | 8 mm | 10 | DIN 912 |",
        "| M3 nut | — | 10 | hex |",
        "",
        "## Motors",
        "| Name | Type | Quantity | Description | Link |",
        "|---|---|---|---|---|",
        "| Stepper 17HS | NEMA17 | 6 | motor | https://shop.example/m |",
      ),
    );
    expect(result.tablesUsed).toEqual([1, 2]);
    expect(result.lines.map((l) => [l.position, l.name, l.category])).toEqual([
      [1, "M3 8 mm DIN 912", "MECHANICAL"],
      [2, "M3 nut hex", "MECHANICAL"],
      [3, "Stepper 17HS", "MOTORS"],
    ]);
    expect(result.lines[2].supplierUrl).toBe("https://shop.example/m");
  });

  const twoKits = md(
    "### Two arms",
    "| Part | Qty |",
    "|---|---|",
    "| Servo | 12 |",
    "| Board | 2 |",
    "### One arm",
    "| Part | Qty |",
    "|---|---|",
    "| Servo | 6 |",
    "| Board | 1 |",
  );

  it("skips a later table that repeats the parts (an alternative kit)", () => {
    const result = read(twoKits);
    expect(result.partsTables).toBe(2);
    expect(result.tablesUsed).toEqual([1]);
    expect(result.lines.map((l) => l.quantity)).toEqual([12, 2]);
  });

  it("reads a cost table that repeats the parts table instead of it", () => {
    // HumbleArm's README: the parts, then "硬件成本估算" (cost estimate).
    const result = read(
      md(
        "## 材料清单（BOM）",
        "| 部件 | 数量 | 说明 |",
        "| --- | --- | --- |",
        "| Arduino UNO | 1 | 主控 |",
        "| MG995 舵机 | 3 | 大扭矩舵机 |",
        "| SG90 舵机 | 3 | 小型 9g 舵机 |",
        "| USB 数据线 | 1 | 烧录 |",
        "## 硬件成本估算（参考）",
        "| 部件 | 数量 | 参考单价 | 小计 |",
        "| --- | --- | --- | --- |",
        "| Arduino UNO（兼容板） | 1 | ¥30 | ¥30 |",
        "| MG995 舵机 | 3 | ¥15 | ¥45 |",
        "| SG90 舵机 | 3 | ¥10 | ¥30 |",
        "| USB 数据线 | 1 | ¥5 | ¥5 |",
        "| 结构件（3D 打印套件） | 1 | ¥30 | ¥30 |",
      ),
    );
    expect(result.tablesUsed).toEqual([2]);
    expect(result.lines.map((l) => [l.position, l.name, l.unitPrice])).toEqual([
      [1, "Arduino UNO（兼容板）", 30],
      [2, "MG995 舵机", 15],
      [3, "SG90 舵机", 10],
      [4, "USB 数据线", 5],
      [5, "结构件（3D 打印套件）", 30],
    ]);
  });

  it("reads exactly the tables asked for", () => {
    expect(read(twoKits, "markdown", [2]).lines.map((l) => l.quantity)).toEqual(
      [6, 1],
    );
    expect(read(twoKits, "markdown", [1, 2]).lines).toHaveLength(4);
  });

  it("ignores tables that are not parts lists", () => {
    const result = parseBom(
      md(
        "| Price | US | EU |",
        "|---|---|---|",
        "| 12V | $482 | €545 |",
        "| Date | Version | File Name |",
        "|---|---|---|",
        "| 2026-03-31 | v1.0 | arm.step |",
      ),
      "markdown",
    );
    expect(result).toEqual({ ok: false, reason: "no_parts_table" });
  });

  it("keeps only http(s) links", () => {
    const { lines } = read(
      md(
        "| Part | Qty | Link |",
        "|-|-|-|",
        "| Servo | 1 | [buy](javascript:alert(1)) |",
      ),
    );
    expect(lines[0].supplierUrl).toBeUndefined();
  });

  it("removes images and HTML from cells", () => {
    const { lines } = read(
      md(
        "| Part Description | Image | File Name | Qty |",
        "|-|-|-|-|",
        '| Base Plate | <img src="./a.png" width="80"> | 01_BASE.step | 1 |',
      ),
    );
    expect(lines[0]).toMatchObject({
      name: "Base Plate",
      partFile: "01_BASE.step",
      quantity: 1,
    });
  });
});

describe("CSV", () => {
  it("reads comma-separated files with quotes", () => {
    const { lines, format } = read(
      'name,qty,unit price,supplier,link\n"Servo, 7.4V",6,$13.89,Feetech,https://feetech.example/s\nTotal,,83.34,,\n',
      "csv",
    );
    expect(format).toBe("csv");
    expect(lines).toEqual([
      {
        position: 1,
        name: "Servo, 7.4V",
        category: "MOTORS",
        quantity: 6,
        unitPrice: 13.89,
        currency: "USD",
        supplier: "Feetech",
        supplierUrl: "https://feetech.example/s",
      },
    ]);
  });

  it("detects semicolons and tabs", () => {
    expect(
      read("Part;Quantity;Price €\nWheel;3;24,50\n", "csv").lines[0],
    ).toMatchObject({
      quantity: 3,
      unitPrice: 24.5,
      currency: "EUR",
    });
    expect(
      read("Name\tQuantity\nCapacitor\t2\n", "csv").lines[0],
    ).toMatchObject({
      name: "Capacitor",
      quantity: 2,
    });
  });

  it("decodes UTF-16 files (EasyEDA exports) and UTF-8 with a byte order mark", () => {
    const utf16 = new Uint8Array([
      0xff,
      0xfe,
      ...new Uint8Array(
        new Uint16Array(
          [..."Name\tQuantity\nLED\t4\n"].map((c) => c.charCodeAt(0)),
        ).buffer,
      ),
    ]);
    expect(read(decodeBomBytes(utf16), "csv").lines[0]).toMatchObject({
      name: "LED",
      quantity: 4,
    });
    const utf8 = new Uint8Array([
      0xef,
      0xbb,
      0xbf,
      ...new TextEncoder().encode("Part,Qty\nNut,8\n"),
    ]);
    expect(read(decodeBomBytes(utf8), "csv").lines[0]).toMatchObject({
      name: "Nut",
      quantity: 8,
    });
  });
});

describe("limits and formats", () => {
  it("refuses oversized files", () => {
    expect(parseBom("x".repeat(MAX_BOM_BYTES + 1), "csv")).toEqual({
      ok: false,
      reason: "too_large",
    });
  });

  it("knows which files it can read", () => {
    expect(bomFormatOf("bom.csv")).toBe("csv");
    expect(bomFormatOf("BOM/BOM.md")).toBe("markdown");
    expect(bomFormatOf("bom.xlsx")).toBeUndefined();
  });

  it.each([
    ["$13.89", 13.89],
    ["40€", 40],
    ["12,50 €", 12.5],
    ["1,234.5", 1234.5],
    ["1.234,5", 1234.5],
    ["1,234", 1234],
    ["~7", 7],
    ["57-61€", undefined],
    ["TBD", undefined],
  ])("number %s → %s", (cell, value) => {
    expect(cellNumber(cell)).toBe(value);
  });
});

// Phase 7: parts lists from Chinese repositories.
describe("Chinese parts lists", () => {
  it("reads Chinese column names, yuan prices and categories", () => {
    const { lines } = read(
      md(
        "| 序号 | 名称 | 规格 | 数量 | 单价（元） | 购买链接 |",
        "|---|---|---|---|---|---|",
        "| 1 | 舵机 | MG996R | 6 | 25.5 | https://item.taobao.com/item.htm?id=1 |",
        "| 2 | 主控板 | ESP32 | 1 | ¥35 | |",
        "| 3 | 螺丝 | M3×10 | 40个 | 0.1 | |",
        "| 合计 | | | | 199.5 | |",
      ),
    );
    expect(lines).toHaveLength(3);
    expect(lines[0]).toMatchObject({
      name: "舵机",
      category: "MOTORS",
      quantity: 6,
      unitPrice: 25.5,
      currency: "CNY",
      supplierUrl: "https://item.taobao.com/item.htm?id=1",
    });
    expect(lines[1]).toMatchObject({
      name: "主控板",
      category: "ELECTRONICS",
      unitPrice: 35,
      currency: "CNY",
    });
    expect(lines[2]).toMatchObject({
      name: "螺丝",
      category: "MECHANICAL",
      quantity: 40,
    });
  });

  it("keeps the rule: a price whose currency is not written is left out", () => {
    const { lines } = read(
      md(
        "| 名称 | 数量 | 价格 |",
        "|---|---|---|",
        "| 电池 | 1 | 50 |",
        "| 电池 | 1 | 50元 |",
      ),
    );
    expect(lines[0].unitPrice).toBeUndefined();
    expect(lines[1]).toMatchObject({ unitPrice: 50, currency: "CNY" });
  });

  it("reads a Chinese CSV with a total-price column", () => {
    const { lines } = read(
      "名称,数量,单价/元,总价/元\r\n同步带,2,8,16\r\n",
      "csv",
    );
    expect(lines[0]).toMatchObject({
      name: "同步带",
      category: "MECHANICAL",
      quantity: 2,
      unitPrice: 8,
      totalPrice: 16,
      currency: "CNY",
    });
  });
});

describe("tables Robotheca once misread (2026-10-21)", () => {
  it("a header naming two currencies leaves the price's own symbol to decide", () => {
    // AM-ARM200: "$15.97" under "Unit Cost (US/EU)" showed as euros.
    const { lines } = read(
      md(
        "| Item | Model / Notes | Qty | Unit Cost (US/EU) | Buy (US) | Unit Cost (CN) | Buy (CN) |",
        "|------|---------------|----:|-------------------|----------|----------------|----------|",
        "| Servo motor | Feetech STS3215 | 4 | $15.97 | [Alibaba](https://www.alibaba.com/a) | ¥110 | [Taobao](https://e.tb.cn/a) |",
        "| Bus board | Waveshare | 1 | | | ¥32 | [Taobao](https://e.tb.cn/b) |",
      ),
    );
    expect(lines[0]).toMatchObject({
      name: "Servo motor",
      quantity: 4,
      unitPrice: 15.97,
      currency: "USD",
      supplierUrl: "https://www.alibaba.com/a",
    });
    // Where the first price and shop columns are empty, the next ones count,
    // in their own currency.
    expect(lines[1]).toMatchObject({
      quantity: 1,
      unitPrice: 32,
      currency: "CNY",
      supplierUrl: "https://e.tb.cn/b",
    });
  });

  it("reads the JPL Open Source Rover's columns", () => {
    const { lines } = read(
      md(
        "| short name | link | cost per part | total # req | total cost |",
        "|---|---|---|---|---|",
        "| wheel | [Wasteland Wheel](https://www.gobilda.com/wheel/) | $24.99 | 6 | $149.94 |",
        "| joint 8mm shaft | [Round Shaft](https://www.gobilda.com/shaft/) | $1.49 | 2 | $2.98 |",
      ),
    );
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatchObject({
      name: "wheel",
      quantity: 6,
      unitPrice: 24.99,
      totalPrice: 149.94,
      currency: "USD",
      supplierUrl: "https://www.gobilda.com/wheel/",
    });
  });

  it("takes the Qty column, not a '#' row number, as the quantity", () => {
    // MARPY (batch 6): the row numbers 1 to 30 were read as quantities.
    const { lines } = read(
      md(
        "| # | Component | Qty | Est. Price | Link |",
        "|---|-----------|-----|-----------|------|",
        "| 1 | ESP32 DevKit V1 | 1 | ~$10 | [Amazon](https://www.amazon.com/dp/a) |",
        "| 3 | TT Encoder Motor | 2 | ~$12 | [Amazon](https://www.amazon.com/dp/b) |",
      ),
    );
    expect(lines.map((l) => [l.name, l.quantity])).toEqual([
      ["ESP32 DevKit V1", 1],
      ["TT Encoder Motor", 2],
    ]);
    // A '#' column alone is still read, as before.
    expect(
      read(md("| Part | # |", "|---|---|", "| Servo | 4 |")).lines[0],
    ).toMatchObject({ name: "Servo", quantity: 4 });
  });

  it("reads 'Qnty' and 'Qtd' as the quantity", () => {
    // ESP Line Follower (OSHWA US002057, batch 6).
    for (const header of ["Qnty", "Qtd"]) {
      const { lines } = read(
        md(
          `${header} | Part | Cost | Buy`,
          "--- | - | - | -",
          "1 | ESP8266 NodeMCU (CP2102) | $5.00 | [eBay](https://www.ebay.com/itm/1)",
        ),
      );
      expect(lines[0]).toMatchObject({
        name: "ESP8266 NodeMCU (CP2102)",
        quantity: 1,
        unitPrice: 5,
        currency: "USD",
        supplierUrl: "https://www.ebay.com/itm/1",
      });
    }
  });
});

describe("sections, price cells and stated totals (the missions, 2026-10-21)", () => {
  const total = (lines: ReturnType<typeof read>["lines"], group?: string) =>
    lines
      .filter((l) => l.group === group)
      .reduce(
        (n, l) => n + (l.totalPrice ?? (l.unitPrice ?? 0) * (l.quantity ?? 1)),
        0,
      );

  // Microban's docs/bom.md: $7,442.20 was shown; the creator says $567.
  const microban = md(
    "At the time of writing, **a Microban robot costs approximately $567**.",
    "## Robot Components",
    "| Component | Quantity | Price | Link |",
    "| :--- | :---: | :--- | :--- |",
    "| BMS | 1 | ~$10.00 | [Amazon](https://amazon.fr/a) |",
    "| Batteries | 2 | ~$4.00 each | [Nkon](https://nkon.nl/b) |",
    "| Dynamixel XL330-M288-T | 19 | $23.90 each | [Robotis](https://robotis.com/c) |",
    "| M2x6 STP39 Screws | 10 | ~$3 (depends on quantity) | [Screwerk](https://screwerk.com/d) |",
    "| 20x30x1mm POM shims | 4 | ~$2.50 for 20 | [AliExpress](https://aliexpress.com/e) |",
    "## Configuration Tools",
    "| Component | Quantity | Price | Link |",
    "| :--- | :---: | :--- | :--- |",
    "| Dynamixel U2D2 | 1 | $32.10 | [Robotis](https://robotis.com/f) |",
    "## Optional Components",
    "| Component | Quantity | Price | Link |",
    "| :--- | :---: | :--- | :--- |",
    "| Screws STP39 2x6 | 100 | ~$30 (depends on quantity) | [Screwerk](https://screwerk.com/g) |",
  );

  it("reads per piece, packs and whole-line prices, by section", () => {
    const { lines, statedTotal } = read(microban);
    expect(statedTotal).toEqual({ min: 567, max: 567, currency: "USD" });
    expect(lines.map((l) => [l.name, l.unitPrice, l.totalPrice])).toEqual([
      ["BMS", 10, undefined],
      ["Batteries", 4, undefined],
      ["Dynamixel XL330-M288-T", 23.9, undefined],
      ["M2x6 STP39 Screws", undefined, 3],
      ["20x30x1mm POM shims", undefined, 2.5],
      ["Dynamixel U2D2", 32.1, undefined],
      ["Screws STP39 2x6", undefined, 30],
    ]);
    expect(lines.map((l) => [l.section, l.group])).toEqual([
      ["Robot Components", undefined],
      ["Robot Components", undefined],
      ["Robot Components", undefined],
      ["Robot Components", undefined],
      ["Robot Components", undefined],
      ["Configuration Tools", "tools"],
      ["Optional Components", "optional"],
    ]);
    // 10 + 8 + 454.10 + 3 + 2.50: the needed parts only.
    expect(total(lines)).toBeCloseTo(477.6, 2);
  });

  // MARPY's docs/bom.md: "Est. Price" is the price of the whole line.
  const marpy = (stated: string) =>
    md(
      stated,
      "| # | Component | Qty | Est. Price | Link |",
      "|---|-----------|-----|------------|------|",
      "| 1 | ESP32 DevKit | 1 | $10 | [Amazon](https://amazon.com/a) |",
      "| 2 | TT Encoder Motor | 2 | $12 | [Amazon](https://amazon.com/b) |",
      "| 3 | M3x8 screws | 14 | $1 | [Amazon](https://amazon.com/c) |",
    );

  it("settles an ambiguous price column with the stated total", () => {
    const { lines } = read(
      marpy("Total cost is approximately **$40-55 USD** depending on parts."),
    );
    // Per piece it would be 10 + 24 + 14 = $48; per line $23. $48 is
    // inside $40-55: per piece stays.
    expect(total(lines)).toBe(48);
    const cheap = read(marpy("Total cost is approximately $20-25."));
    expect(cheap.lines.map((l) => [l.unitPrice, l.totalPrice])).toEqual([
      [10, undefined],
      [undefined, 12],
      [undefined, 1],
    ]);
    expect(total(cheap.lines)).toBe(23);
  });

  it("keeps prices per piece when the document states no total", () => {
    expect(total(read(marpy("# MARPY parts")).lines)).toBe(48);
  });

  it("takes quantities from the prices when the quantity column disagrees", () => {
    // Roboto Origin's shape: unit price × quantity never gives the total,
    // but every total is a whole number of unit prices.
    const { lines } = read(
      md(
        "| Item | Qty | Unit Price (CNY) | Total (CNY) |",
        "| --- | --- | --- | --- |",
        "| Atom arm (1) | 1 | 120 | 480 |",
        "| Atom arm (2) | 2 | 160 | 640 |",
        "| IMU carrier board | 3 | 110 | 110 |",
      ),
    );
    expect(lines.map((l) => l.quantity)).toEqual([4, 4, 1]);
  });

  it("marks the creator's alternatives and leaves the rest needed", () => {
    // Sesame Robot's hardware/bom/README.md.
    const { lines } = read(
      md(
        "## Core Electronics (Both Builds)",
        "| Item | Qty | Source |",
        "| --- | --- | --- |",
        "| MG90S servos | 8 (buy 10 for spares) | [Amazon](https://amazon.com/a) |",
        "## Wiring Option A – S2 Mini / Hand-Wired Harness",
        "| Item | Qty | Source |",
        "| --- | --- | --- |",
        "| Lolin ESP32-S2 Mini | 1 | [Amazon](https://amazon.com/b) |",
        "## Wiring Option B – Sesame Distro Board V3/V2",
        "| Item | Qty | Source |",
        "| --- | --- | --- |",
        "| Sesame Distro Board V3/V2 PCB | 1 | [GitHub](https://github.com/x) |",
      ),
    );
    expect(lines.map((l) => [l.name, l.quantity, l.group])).toEqual([
      ["MG90S servos", 8, undefined],
      ["Lolin ESP32-S2 Mini", 1, "option"],
      ["Sesame Distro Board V3/V2 PCB", 1, "option"],
    ]);
  });

  it("finds stated totals in prose, not prices per piece", () => {
    expect(statedTotalIn("|**Model: | TOTAL:49713CNY | Sign:**")).toEqual({
      min: 49713,
      max: 49713,
      currency: "CNY",
    });
    expect(statedTotalIn("The servos cost $4 each.")).toBeUndefined();
    expect(statedTotalIn("A $25 robot, no soldering.")).toBeUndefined();
    // oomwoo: an example of how prices are written, not a total.
    expect(
      statedTotalIn(
        'I record two prices for each part in the BoM table, for example "$15-$25".',
      ),
    ).toBeUndefined();
    expect(
      statedTotalIn("You will need $50-60 in hardware components."),
    ).toEqual({ min: 50, max: 60, currency: "USD" });
  });

  it("reads a README's cost strictly: a range, or a sentence saying total", () => {
    const readme = md(
      "# A robot",
      "A Microban robot costs approximately $567.",
      "| Part | Price |",
      "| --- | --- |",
      "| Total | $93.94 |",
    );
    expect(proseTotal(readme)).toEqual({ min: 567, max: 567, currency: "USD" });
    expect(proseTotal(readme, true)).toBeUndefined();
    expect(proseTotal("You need $50-60 in hardware components.", true)).toEqual(
      { min: 50, max: 60, currency: "USD" },
    );
    expect(proseTotal("The total cost is about €140.", true)).toEqual({
      min: 140,
      max: 140,
      currency: "EUR",
    });
  });
});

describe("costs stated as an upper bound (2026-10-21)", () => {
  it("reads 'under $400' and 'less than 15,000 RMB', even in a README", () => {
    // Open Duck Mini v2's README.
    expect(
      proseTotal("The full BOM cost should be under $400 !", true),
    ).toEqual({ min: 0, max: 400, currency: "USD", under: true });
    // NanoLoong's README.
    expect(
      proseTotal(
        "The cost of the whole machine is less than 15,000 RMB!",
        true,
      ),
    ).toEqual({ min: 0, max: 15000, currency: "CNY", under: true });
    // Not a bound: a plain figure in a README still needs "total".
    expect(proseTotal("The BOM cost is $400.", true)).toBeUndefined();
  });
});
