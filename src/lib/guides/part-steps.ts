import type { GuideSection } from "./types";

// Where the published guide names a 3D part (the 3D viewer's part card,
// docs/VIEWER_PLAN.md). A plain search of the guide's own words: a step is
// listed when its title, needs, actions or warnings hold the part's name
// as whole words. Nothing is guessed: a part the guide calls something
// else ("forearm" for lower_arm_link) is listed nowhere, and the card says
// what it searched for.

/** A step of the published guide, numbered as the page numbers it. */
export interface GuideStepText {
  number: number;
  title: string;
  /** Title, needs, actions and warnings, in lower case. */
  text: string;
}

export function guideStepTexts(sections: GuideSection[]): GuideStepText[] {
  let number = 0;
  return sections.flatMap((section) =>
    section.steps.map((step) => ({
      number: ++number,
      title: step.title,
      text: [step.title, ...step.needs, ...step.actions, ...step.warnings]
        .join("\n")
        .toLowerCase(),
    })),
  );
}

/**
 * The words a 3D part is called by: "upper_arm_link" → "upper arm",
 * "Follower_Base.STL" → "follower base". Words holding a digit (so101,
 * v1) and a final "link" are left out; null when under 3 letters remain.
 */
export function partPhrase(name: string): string | null {
  const words = name
    .replace(/\.[a-z0-9]{2,4}$/i, "")
    .split(/[\s_\-.]+/)
    .map((w) => w.toLowerCase())
    .filter((w) => w && !/\d/.test(w));
  if (words.at(-1) === "link") words.pop();
  const phrase = words.join(" ");
  return phrase.replace(/[^a-z]/g, "").length >= 3 ? phrase : null;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The steps whose text names the phrase as whole words. */
export function stepsNaming(
  steps: GuideStepText[],
  phrase: string,
): GuideStepText[] {
  const words = phrase.split(" ").map(escape).join("[\\s_-]+");
  const re = new RegExp(`(^|[^a-z0-9])${words}($|[^a-z0-9])`);
  return steps.filter((s) => re.test(s.text));
}
