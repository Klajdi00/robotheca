import type {
  ModerationAction,
  ModerationGround,
} from "@/generated/prisma/client";

// What an admin's decision holds, and its checks, shared by the form in the
// browser and the server (./decide.ts).

export const DECIDE_ACTIONS: Array<{
  value: Exclude<ModerationAction, "RESTORE">;
  label: string;
}> = [
  {
    value: "NO_ACTION",
    label: "No action: nothing illegal or against the terms",
  },
  { value: "UNPUBLISH", label: "Unpublish the robot" },
  { value: "OTHER", label: "Another change, made by hand (describe it)" },
];

export const GROUNDS: Array<{ value: ModerationGround; label: string }> = [
  { value: "ILLEGAL", label: "Illegal content" },
  { value: "TERMS", label: "Against the terms of use" },
];

export interface DecisionInput {
  action: string;
  change: string;
  ground: string;
  groundDetail: string;
  facts: string;
}

export type DecisionField =
  "action" | "change" | "ground" | "groundDetail" | "facts";
export type DecisionErrors = Partial<Record<DecisionField, string>>;

export const restricts = (action: string) =>
  action === "UNPUBLISH" || action === "OTHER";

export function validateDecision(input: DecisionInput): DecisionErrors {
  const errors: DecisionErrors = {};
  if (!DECIDE_ACTIONS.some((a) => a.value === input.action)) {
    errors.action = "Choose what to do.";
  }
  if (input.action === "OTHER" && input.change.trim().length < 5) {
    errors.change = "Say what you changed.";
  }
  if (restricts(input.action)) {
    if (!GROUNDS.some((g) => g.value === input.ground)) {
      errors.ground = "Choose the ground: illegal content or the terms.";
    }
    if (input.groundDetail.trim().length < 10) {
      errors.groundDetail =
        "Name the law or the rule of the terms, and why it applies.";
    }
  }
  if (input.facts.trim().length < 20) {
    errors.facts =
      "Write the facts the decision rests on (20 characters or more).";
  }
  return errors;
}
