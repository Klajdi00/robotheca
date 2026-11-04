import { describe, expect, it } from "vitest";
import { parseBom } from "@/lib/bom";

// A currency column per line (MABEL's hardware/bom/data/core.csv at
// 448a2af, 2026-11-05): "unit_price" holds bare numbers, "currency" says
// USD or CNY for each line.

const csv = (...lines: string[]) => lines.join("\n");
function read(text: string) {
  const result = parseBom(text, "csv");
  if (!result.ok) throw new Error(`expected a BOM, got ${result.reason}`);
  return result;
}

describe("a currency column", () => {
  it("names each line's currency (MABEL)", () => {
    const r = read(
      csv(
        "ref,section,item,spec,qty,unit_price,currency,vendor,link,fgroup,status,note",
        '1.01,Mobile base,REV 3in MAXSwerve Module,"REV-21-3005, module only",3,275.00,USD,revrobotics.com,https://www.revrobotics.com/rev-21-3005/,actuation,corrected,REV catalogue price.',
        "2.07,Body,DAMIAO DM10422P torso actuator,,1,1999.00,CNY,,,actuation,sheet,",
      ),
    );
    expect(r.lines).toHaveLength(2);
    expect(r.lines[0]).toMatchObject({
      name: "REV 3in MAXSwerve Module",
      quantity: 3,
      unitPrice: 275,
      currency: "USD",
      supplierUrl: "https://www.revrobotics.com/rev-21-3005/",
    });
    expect(r.lines[1]).toMatchObject({ unitPrice: 1999, currency: "CNY" });
  });

  it("leaves a price out when the cell names another currency", () => {
    const r = read(
      csv(
        "item,qty,unit_price,currency",
        "Servo,2,€12.00,USD",
        "Board,1,30,EUR",
      ),
    );
    expect(r.lines[0].unitPrice).toBeUndefined();
    expect(r.lines[1]).toMatchObject({ unitPrice: 30, currency: "EUR" });
  });

  it("a bare price without one stays unpriced", () => {
    const r = read(csv("item,qty,unit_price", "Servo,2,12.00"));
    expect(r.lines[0].unitPrice).toBeUndefined();
  });
});
