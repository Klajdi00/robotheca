import { describe, expect, it } from "vitest";
import {
  aboutLicence,
  LEGAL_NOTICE,
  warningsFor,
  withoutOwnLegalNotice,
} from "@/lib/assistant/notices";

// Robotheca's fixed texts beside an answer (docs/AI_ASSISTANT.md §1.9).

describe("aboutLicence", () => {
  it("sees licence questions in several languages", () => {
    for (const q of [
      "Can I sell Qmini kits?",
      "Can I post the English translation on my blog?",
      "Is PAROL6 GPL?",
      "我可以商用吗？",
      "販売してもいいですか？",
      "Puis-je vendre des kits ?",
    ]) {
      expect(aboutLicence(q, "…"), q).toBe(true);
    }
  });

  it("also when only the answer turns to the licence", () => {
    expect(aboutLicence("Can I print it for my school?", "The licence…")).toBe(
      true,
    );
  });

  it("not for build questions", () => {
    expect(
      aboutLicence(
        "How is the Raspberry Pi 5 powered?",
        "Through a converter.",
      ),
    ).toBe(false);
  });

  it("is the owner's text", () => {
    expect(LEGAL_NOTICE).toBe("This is not legal advice.");
  });
});

describe("warningsFor", () => {
  it("chooses warnings by words, in any language", () => {
    expect(warningsFor(["Which battery should I use?"])).toEqual(["battery"]);
    expect(warningsFor(["How do I wire the mains side?"])).toEqual(["mains"]);
    expect(warningsFor(["DualEye 的 18650 电池"])).toEqual(["battery"]);
    expect(warningsFor(["Solder the power set", "230V AC input"])).toEqual([
      "mains",
      "soldering",
    ]);
    expect(warningsFor(["Do I set the motor IDs first?"])).toEqual([]);
  });
});

describe("withoutOwnLegalNotice", () => {
  it("removes the model's own notice, in its usual forms", () => {
    expect(
      withoutOwnLegalNotice("No: CC-BY-NC-SA-4.0. This is not legal advice."),
    ).toBe("No: CC-BY-NC-SA-4.0.");
    expect(
      withoutOwnLegalNotice(
        "Yes.\n\n*This answer does not constitute legal advice.*",
      ),
    ).toBe("Yes.");
    expect(
      withoutOwnLegalNotice(
        "Yes, with credit. It does not constitute legal advice.",
      ),
    ).toBe("Yes, with credit.");
  });
});
