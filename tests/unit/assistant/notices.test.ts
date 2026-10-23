import { describe, expect, it } from "vitest";
import {
  aboutLicence,
  LEGAL_NOTICE,
  WARNINGS,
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

describe("the warnings' texts", () => {
  it("are the owner's, word for word (2026-10-23)", () => {
    expect(WARNINGS).toEqual({
      battery:
        "Lithium batteries can catch fire. Charge them only with a charger made for that battery, never unattended, on a surface that can't burn. Don't use a swollen or damaged battery. Never short-circuit the terminals. Follow the creator's and the battery maker's instructions.",
      mains:
        "Mains electricity can kill. Use a closed, certified power supply, and have a qualified person do any wiring on the mains side. Never work on a circuit that is plugged in.",
      soldering:
        "A soldering iron burns. Work in an airy place, use a stand, wear eye protection, and wash your hands after handling solder.",
    });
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
