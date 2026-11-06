import { describe, expect, it } from "vitest";
import type { Analysis } from "@/lib/import/analyse";
import type { Draft } from "@/lib/import/draft";
import { rereadCard } from "@/lib/import/reread";

// A robot read again as Robotheca (the owner, 2026-11-06: Asimov 1 from
// 6 October to 4 November): the page's words stay, the files and licenses
// come from the new reading, the photo stays while its file exists.

const current: Draft = {
  name: "Asimov 1",
  summary: "An open-source 1.2 m humanoid.",
  category: "humanoid",
  difficulty: "advanced",
  tools: ["3D printer"],
  license: { hardware: "CERN-OHL-S-2.0", software: "GPL-2.0-only" },
  files: {
    urdf: "sim-model/urdf/asimov_1.urdf",
    bom: "mechanical/accessories/stool/BOM.csv",
    images: ["assets/asimov-v1.jpg"],
  },
};

const analysis = (overrides: Partial<Analysis> = {}): Analysis =>
  ({
    urdfs: [{ path: "sim-model/asimov_1_27dof/urdf/asimov_1_27dof.urdf" }],
    bom: null,
    licenses: {
      hardware: { expression: "CERN-OHL-S-2.0" },
      software: { expression: "GPL-2.0-only" },
    },
    found: {
      partsFolders: [],
      cad: { count: 196, path: "mechanical/ASV1" },
      electronics: { count: 0, path: null },
      docs: null,
      images: ["assets/asimov-v1.jpg", "mechanical/naming_convention.png"],
    },
    ...overrides,
  }) as unknown as Analysis;

describe("rereadCard", () => {
  it("keeps the page's words and takes the new reading's files", () => {
    const card = rereadCard(current, analysis());
    expect(card).toMatchObject({
      name: "Asimov 1",
      summary: "An open-source 1.2 m humanoid.",
      category: "humanoid",
      difficulty: "advanced",
      tools: ["3D printer"],
    });
    expect(card.files).toEqual({
      urdf: "sim-model/asimov_1_27dof/urdf/asimov_1_27dof.urdf",
      cad: "mechanical/ASV1/",
      images: ["assets/asimov-v1.jpg"],
    });
    // The stool's list is gone: the new reading found no parts list.
    expect(card.files?.bom).toBeUndefined();
  });

  it("drops a photo whose file left the repository", () => {
    const card = rereadCard(
      current,
      analysis({
        found: {
          ...analysis().found,
          images: ["assets/asimov-v2.jpg"],
        },
      } as Partial<Analysis>),
    );
    expect(card.files?.images).toEqual(["assets/asimov-v2.jpg"]);
  });

  it("keeps the page's licenses when the new reading has none", () => {
    const card = rereadCard(
      current,
      analysis({ licenses: {} } as Partial<Analysis>),
    );
    expect(card.license).toEqual(current.license);
  });
});
