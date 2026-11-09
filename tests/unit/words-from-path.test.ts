import { describe, expect, it } from "vitest";
import { wordsFromPath } from "@/lib/search/words-from-path";

// The "Page not found" page starts its search with the missing address's
// words (src/lib/search/words-from-path.ts).

describe("wordsFromPath", () => {
  it("reads a slug as words", () => {
    expect(wordsFromPath("/robots/open-arm-v2")).toBe("open arm v2");
    expect(wordsFromPath("/software/ros2_control")).toBe("ros2 control");
    expect(wordsFromPath("/robots/so-101/")).toBe("so 101");
  });

  it("drops the query, the fragment and a file extension", () => {
    expect(wordsFromPath("/guides/wiring-guide.html?x=1#top")).toBe(
      "wiring guide",
    );
  });

  it("decodes the address, and survives a broken escape", () => {
    expect(wordsFromPath("/robots/r%C3%A9mi-bot")).toBe("rémi bot");
    expect(wordsFromPath("/robots/bad%E0%A4")).toBe("bad E0 A4");
  });

  it("gives nothing for the home page, a number, an id or a hash", () => {
    expect(wordsFromPath("/")).toBe("");
    expect(wordsFromPath("/robots/12345")).toBe("");
    expect(wordsFromPath("/x/clh3k9x0a0000qz8r2b1c4d5e")).toBe("");
    expect(wordsFromPath("/commit/5f6d2b8a9c0e1f2a3b4c")).toBe("");
  });

  it("keeps symbols out and cuts a long address at a word", () => {
    expect(wordsFromPath("/robots/%3Cscript%3Ealert(1)%3C%2Fscript%3E")).toBe(
      "script alert 1 script",
    );
    const long = wordsFromPath(`/robots/${"word-".repeat(30)}end`);
    expect(long.length).toBeLessThanOrEqual(60);
    expect(long.endsWith("word")).toBe(true);
  });
});
