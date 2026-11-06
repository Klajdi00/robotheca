import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LinkedText } from "@/components/guides/step-by-step";
import { decodeEntities } from "@/lib/guides/text";

// The creator's text on a "Step by step" page (the owner, 2026-11-05): HTML
// codes as their characters, the creator's emphasis shown, nothing else
// changed. Each line is from a real draft.

const render = (text: string) =>
  renderToStaticMarkup(createElement(LinkedText, { text }));

describe("guide text", () => {
  it("reads HTML codes as their characters", () => {
    expect(decodeEntities("JST female 4pin &harr; Dupont female 4pin")).toBe(
      "JST female 4pin ↔ Dupont female 4pin",
    );
    expect(decodeEntities("VCC/5V (white) &#8594; GND &#x2192; enA")).toBe(
      "VCC/5V (white) → GND → enA",
    );
    // An unknown name stays as written.
    expect(decodeEntities("&notacode; & more")).toBe("&notacode; & more");
  });

  it("shows the creator's emphasis and ↔ (JPL rover, Open Duck)", () => {
    expect(render("1. 4x: JST female 4pin &harr; Dupont female 4pin")).toBe(
      "1. 4x: JST female 4pin ↔ Dupont female 4pin",
    );
    expect(
      render(
        "This sould be done independently on each motor *before* builiding the duck.",
      ),
    ).toBe(
      "This sould be done independently on each motor <em>before</em> builiding the duck.",
    );
    expect(render("**Data lines:** 30AWG silicone wire")).toBe(
      "<strong>Data lines:</strong> 30AWG silicone wire",
    );
  });

  it("leaves a sum's asterisk and snake_case names as written (Sawppy, Open Duck)", () => {
    const sum =
      "Fast PLA rough draft: 7.5 hours per wheel * 6 wheels = 45 hours total";
    expect(render(sum)).toBe(sum);
    expect(render('"left_hip_yaw": 20,')).toBe("&quot;left_hip_yaw&quot;: 20,");
  });

  it("keeps links and code as before", () => {
    expect(
      render("Buy [from Gobilda](https://www.gobilda.com/x) or run `make`"),
    ).toContain(
      '<code class="rounded bg-panel-2 px-1 font-mono text-[0.9em]">make</code>',
    );
  });

  it("takes tracking that pays no one off a guide's links, and keeps a creator's code (SO-101)", () => {
    const html = render(
      "In a single bundle on Alibaba: https://www.alibaba.com/product-detail/6PCS-7-4V-STS3215-Servos-for_1601428584027.html?spm=a2747.product_manager.0.0.757c2c3clU7uH3",
    );
    expect(html).toContain(
      'href="https://www.alibaba.com/product-detail/6PCS-7-4V-STS3215-Servos-for_1601428584027.html"',
    );
    expect(
      render("[Buy it](https://www.amazon.com/dp/B0D3XQ97XM?tag=creator-20)"),
    ).toContain('href="https://www.amazon.com/dp/B0D3XQ97XM?tag=creator-20"');
  });
});
