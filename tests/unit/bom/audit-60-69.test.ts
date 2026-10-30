import { describe, expect, it } from "vitest";
import { parseBom } from "@/lib/bom";
import { classifyTree } from "@/lib/import/classify";
import { stepHeadings } from "@/lib/robots/guide-steps";
import { partsListDocument } from "@/lib/score/facts";

// The 60–69 audit's reader fixes (the owner's yes, 2026-10-30), each on an
// extract of the creator's own file at its pinned commit.

const md = (...lines: string[]) => lines.join("\n");
function read(text: string) {
  const result = parseBom(text, "markdown");
  if (!result.ok) throw new Error(`expected a BOM, got ${result.reason}`);
  return result;
}

describe("parts tables the 60–69 audit found", () => {
  it("a 'Total Price' column without a count (Just1)", () => {
    const r = read(
      md(
        "| Item | Description | Link (as of March 2025) | Total Price (as of March 2025) | Why |",
        "| --- | --- | --- | --- | --- |",
        "| Control Unit | Raspberry Pi v4 8Gb | [Link](https://www.adafruit.com/product/4564) | $83 | Room for more |",
        "| Micro SD card | 16GB Micro SD Card | [Link](https://www.amazon.com/dp/B0DBLWVSM8) | $7 | The OS |",
        "| Wheels + Motors | 4 motors | [Link](https://www.amazon.com/dp/B07DQGX369) | $16 | Drive |",
      ),
    );
    expect(r.lines[0]).toMatchObject({
      name: "Control Unit",
      totalPrice: 83,
      currency: "USD",
      supplierUrl: "https://www.adafruit.com/product/4564",
    });
    expect(r.lines[0].quantity).toBeUndefined();
  });

  it("'Minimum needed' and plain heading lines in a table without outer pipes (Manuel 1.0)", () => {
    const r = read(
      md(
        "## Bill of materials",
        "",
        "Item | Minimum needed | Bundle price | Total price",
        "-|-|-|-",
        "Motors and electronics",
        "[DYNAMIXEL XM540-W270-T](https://www.robotis.us/dynamixel-xm540-w270-t/) | 2 | $482.89 | $965.78",
        "Bearings and rails",
        "[30x42x7mm bearings](https://www.amazon.com/dp/B082PXK5K9) | 10 | $15.19 / 10 | $15.19",
      ),
    );
    expect(r.lines.map((l) => [l.name, l.quantity, l.totalPrice])).toEqual([
      ["DYNAMIXEL XM540-W270-T", 2, 965.78],
      ["30x42x7mm bearings", 10, 15.19],
    ]);
  });

  it("'Material' and 'Price in Germany (Euro)'; a dollar price in a euro column is left out (AcroMonk)", () => {
    const r = read(
      md(
        "|Material|Price in Germany (Euro)|Sample Provider|",
        "|:--|:--:|:--:|",
        "|LiPo Battery|27.80|[purchase link](https://www.stefansliposhop.de/akkus/1225.html)|",
        "|Raspberry Pi 4 Modell B 4 GB|81.48|[purchase link](https://www.rasppishop.de/Raspberry-Pi-4)|",
        "|MicroSD 64GB|12.49|[purchase link](https://www.reichelt.de/microsd)|",
        "|qdd100 servo|539.00 $|[purchase link](https://mjbots.com/products/qdd100)|",
      ),
    );
    expect(r.lines.map((l) => l.name)).toEqual([
      "LiPo Battery",
      "Raspberry Pi 4 Modell B 4 GB",
      "MicroSD 64GB",
    ]);
    expect(r.lines[0]).toMatchObject({ totalPrice: 27.8, currency: "EUR" });
  });

  it("the header '物料名' (Venus-1)", () => {
    const r = read(
      md(
        "| 物料名 | 单价（RMB） | 数量 | 总价（RMB） |",
        "| ---- | ---- | ---- | ---- |",
        "| CyberGear微电机 | 499 | 2 | 998 |",
      ),
    );
    expect(r.lines[0]).toMatchObject({
      name: "CyberGear微电机",
      quantity: 2,
      unitPrice: 499,
      totalPrice: 998,
      currency: "CNY",
    });
  });

  it("an HTML table in a README (LazyBot)", () => {
    const r = read(
      md(
        "<table>",
        "  <thead><tr><th>Image</th><th>Component</th><th>Price</th><th>Role / Function</th></tr></thead>",
        "  <tbody>",
        '    <tr><td><img src="./assets/Pi5.jpg" alt="Raspberry Pi 5"></td><td><a href="https://www.aliexpress.com/item/1005008153885728.html">Raspberry Pi 5</a></td><td>$100.00</td><td>High-level processing</td></tr>',
        '    <tr><td><img src="./assets/lidar.jpg"></td><td><a href="https://www.aliexpress.com/item/1005007915572042.html">RPLidar C1</a></td><td>$67.87</td><td>360° scan</td></tr>',
        '    <tr><td></td><td><a href="https://www.aliexpress.com/item/1.html">Logitech C270 Camera</a></td><td>$24.76</td><td>Vision</td></tr>',
        "  </tbody>",
        "</table>",
      ),
    );
    expect(r.lines[0]).toMatchObject({
      name: "Raspberry Pi 5",
      totalPrice: 100,
      currency: "USD",
      supplierUrl: "https://www.aliexpress.com/item/1005008153885728.html",
    });
    expect(r.lines).toHaveLength(3);
  });
});

describe("files the 60–69 audit found", () => {
  it("parts files by their creators' names", () => {
    const c = classifyTree(
      new Map([
        ["README.md", 1000],
        ["Bot/Hardware/Bill_of_material.md", 2779],
        ["hardware/bills-of-materials.md", 2427],
        ["design/README.md", 9659],
      ]),
    );
    expect(c.bomCandidates).toEqual([
      "hardware/bills-of-materials.md",
      "Bot/Hardware/Bill_of_material.md",
      "design/README.md",
      "README.md",
    ]);
    // "BoM.ods" as written (Reasonable Outdoor Robot).
    expect(partsListDocument([["BoM/BoM.ods", 30_000]])).toBe("BoM/BoM.ods");
  });

  it("'## Part1:' headings are build steps (Yertle)", () => {
    expect(
      stepHeadings(
        md("## Part1: Legs", "## Part2: Body", "## Part3: Electronics"),
        "design/README.md",
      ).map((s) => s.title),
    ).toEqual(["Legs", "Body", "Electronics"]);
  });
});
