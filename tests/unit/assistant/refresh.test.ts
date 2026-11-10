import { describe, expect, it } from "vitest";
import { pieceHash } from "@/lib/assistant/index-robot";
import type { Piece } from "@/lib/assistant/pieces";
import { changedPieces } from "@/lib/assistant/refresh";

// Robotheca's own pieces made again from the database (the owner,
// 2026-11-10: "What can I build?" kept LeKiwi's cost of 25 October): only
// the facts and catalogue pieces whose text changed.

const piece = (kind: string, heading: string, text: string): Piece => ({
  kind: kind as Piece["kind"],
  heading,
  text,
  path: null,
  language: "en",
  translated: false,
});

const stored = (id: string, p: Piece) => ({
  id,
  kind: p.kind,
  heading: p.heading,
  textHash: pieceHash(p),
});

describe("changedPieces", () => {
  const oldFacts = piece(
    "facts",
    "About LeKiwi",
    "Cost: €537.65 (total of its parts list).",
  );
  const newFacts = piece(
    "facts",
    "About LeKiwi",
    "Cost: €545.80, excluding 3D-printing filament. As the creator totals it in BOM.md, for the 12V version.",
  );
  const catalogue = piece("catalogue", "LeKiwi", "LeKiwi: wheeled robot.");

  it("finds a changed facts piece by its kind and heading", () => {
    const changes = changedPieces(
      [newFacts, catalogue],
      [stored("f", oldFacts), stored("c", catalogue)],
    );
    expect(changes).toEqual([{ id: "f", piece: newFacts }]);
  });

  it("leaves the guide and parts-list pieces to the full index", () => {
    const guide = piece("guide", "Wiring", "new text");
    const parts = piece("parts", "Parts list, lines 1 to 20", "new lines");
    expect(
      changedPieces(
        [guide, parts],
        [
          stored("g", piece("guide", "Wiring", "old text")),
          stored("p", piece("parts", "Parts list, lines 1 to 20", "old")),
        ],
      ),
    ).toEqual([]);
  });

  it("adds nothing for a piece never stored", () => {
    expect(changedPieces([newFacts], [])).toEqual([]);
  });
});
