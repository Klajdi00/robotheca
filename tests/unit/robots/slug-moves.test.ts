import { describe, expect, it } from "vitest";
import { movedSlug, SLUG_MOVES, slugRedirects } from "@/lib/robots/slug-moves";

// Robot addresses the owner moved (2026-11-05: MABEL to /robots/open-mabel).

const moves = [
  {
    from: "mabel-2",
    to: "open-mabel",
    repo: "https://github.com/robotmabel/open_mabel",
    why: "test",
  },
];

describe("moved robot addresses", () => {
  it("redirect for good, sub-pages included", () => {
    expect(slugRedirects(moves)).toEqual([
      {
        source: "/robots/mabel-2/:path*",
        destination: "/robots/open-mabel/:path*",
        permanent: true,
      },
    ]);
  });

  it("give the moved robot its new address on a new import, and no one the old one", () => {
    expect(
      movedSlug("mabel-2", "https://github.com/RobotMabel/open_mabel", moves),
    ).toBe("open-mabel");
    expect(
      movedSlug("mabel-2", "https://github.com/someone/mabel", moves),
    ).toBe("taken");
    expect(
      movedSlug("mabel-3", "https://github.com/someone/mabel", moves),
    ).toBeNull();
  });

  it("never point to another moved address or to themselves", () => {
    const from = new Set(SLUG_MOVES.map((m) => m.from));
    for (const m of SLUG_MOVES) {
      expect(from.has(m.to)).toBe(false);
      expect(m.to).not.toBe(m.from);
      expect(m.to).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });
});
