import { DIFFICULTIES, type RobotYaml } from "@/lib/robot-yaml/types";
import type { SuggestionField } from "./fields";

// "Suggest a correction" (track A, B12): reading what a person typed, and
// what an accepted suggestion changes in a robot's robotheca.yaml. Pure:
// the form, the admin page and tests import it (no database here).

export const SOURCE_MIN = 5;
export const SOURCE_MAX = 300;
export const TOOLS_MAX = 12;
export const TOOL_MAX = 40;
/** Suggestions one person may send per day. */
export const PER_DAY = 10;
/** Kept one year after they were sent (/privacy, once approved). */
export const KEEP_DAYS = 365;

export type SuggestionValue =
  | { field: "cost"; amount: number; currency: string }
  | { field: "tools"; tools: string[] }
  | { field: "level"; level: (typeof DIFFICULTIES)[number] }
  | { field: "time"; handsOnHours: number | null; printHours: number | null };

export interface SuggestionInput {
  field: string;
  amount?: string;
  currency?: string;
  tools?: string;
  level?: string;
  handsOnHours?: string;
  printHours?: string;
  source: string;
  credit: boolean;
}

export type SuggestionErrors = Partial<
  Record<"field" | "value" | "source", string>
>;

const number = (text: string | undefined): number | null | "invalid" => {
  const t = (text ?? "").trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : "invalid";
};

/** The suggestion as stored, or what is wrong with it. */
export function readSuggestion(
  input: SuggestionInput,
):
  | { ok: true; value: SuggestionValue; source: string; credit: boolean }
  | { ok: false; errors: SuggestionErrors } {
  const errors: SuggestionErrors = {};
  const source = input.source.replace(/\s+/g, " ").trim();
  if (source.length < SOURCE_MIN) {
    errors.source =
      "Say where you read it: a link, or a few words (the creator's README, a shop page…).";
  } else if (source.length > SOURCE_MAX) {
    errors.source = `${SOURCE_MAX} characters at most.`;
  }

  let value: SuggestionValue | null = null;
  switch (input.field as SuggestionField) {
    case "cost": {
      const amount = number(input.amount);
      const currency = (input.currency ?? "").trim().toUpperCase();
      if (amount === null || amount === "invalid" || amount === 0) {
        errors.value = "The total cost, as a number, like 245 or 245.50.";
      } else if (!/^[A-Z]{3}$/.test(currency)) {
        errors.value = "A three-letter currency code, like EUR or USD.";
      } else {
        value = { field: "cost", amount, currency };
      }
      break;
    }
    case "tools": {
      const tools = [
        ...new Set(
          (input.tools ?? "")
            .split(/[,\n]/)
            .map((t) => t.replace(/\s+/g, " ").trim())
            .filter(Boolean),
        ),
      ];
      if (tools.length === 0) errors.value = "Name at least one tool.";
      else if (
        tools.length > TOOLS_MAX ||
        tools.some((t) => t.length > TOOL_MAX)
      )
        errors.value = `At most ${TOOLS_MAX} tools of ${TOOL_MAX} characters each.`;
      else value = { field: "tools", tools };
      break;
    }
    case "level": {
      const level = (input.level ?? "").trim();
      if (!DIFFICULTIES.includes(level as (typeof DIFFICULTIES)[number]))
        errors.value = "Choose a level.";
      else
        value = {
          field: "level",
          level: level as (typeof DIFFICULTIES)[number],
        };
      break;
    }
    case "time": {
      const hands = number(input.handsOnHours);
      const print = number(input.printHours);
      if (hands === "invalid" || print === "invalid")
        errors.value = "Hours as numbers, like 6 or 1.5.";
      else if (hands === null && print === null)
        errors.value = "Give the hands-on time, the print time, or both.";
      else value = { field: "time", handsOnHours: hands, printHours: print };
      break;
    }
    default:
      errors.field = "Choose what to correct.";
  }
  if (Object.keys(errors).length > 0 || !value) return { ok: false, errors };
  return { ok: true, value, source, credit: input.credit };
}

/** The suggestion in words, for the admin page and the credit line. */
export function describeValue(value: SuggestionValue): string {
  switch (value.field) {
    case "cost":
      return `${value.amount} ${value.currency}`;
    case "tools":
      return value.tools.join(", ");
    case "level":
      return value.level.charAt(0).toUpperCase() + value.level.slice(1);
    case "time":
      return [
        value.handsOnHours !== null && `${value.handsOnHours} h hands-on`,
        value.printHours !== null && `${value.printHours} h printing`,
      ]
        .filter(Boolean)
        .join(", ");
  }
}

/** What the robot's robotheca.yaml says now, in the same words. */
export function currentValue(
  robot: {
    estimatedCost: number | null;
    estimatedCostCurrency: string | null;
    tools: string[];
    difficulty: string;
    handsOnHours: number | null;
    printHours: number | null;
  },
  field: string,
): string {
  switch (field as SuggestionField) {
    case "cost":
      return robot.estimatedCost !== null && robot.estimatedCostCurrency
        ? describeValue({
            field: "cost",
            amount: robot.estimatedCost,
            currency: robot.estimatedCostCurrency,
          })
        : "none in robotheca.yaml";
    case "tools":
      return robot.tools.length > 0 ? robot.tools.join(", ") : "none listed";
    case "level":
      return describeValue({
        field: "level",
        level: robot.difficulty as (typeof DIFFICULTIES)[number],
      });
    case "time":
      return robot.handsOnHours === null && robot.printHours === null
        ? "none stated"
        : describeValue({
            field: "time",
            handsOnHours: robot.handsOnHours,
            printHours: robot.printHours,
          });
    default:
      return "";
  }
}

/** The robot's robotheca.yaml with the accepted suggestion in it. */
export function applyToRobotYaml(
  robot: RobotYaml,
  value: SuggestionValue,
): RobotYaml {
  switch (value.field) {
    case "cost":
      // A new figure: the old range or note no longer describe it.
      return {
        ...robot,
        estimated_cost: { amount: value.amount, currency: value.currency },
      };
    case "tools":
      return { ...robot, tools: value.tools };
    case "level":
      return { ...robot, difficulty: value.level };
    case "time": {
      const next = { ...robot };
      if (value.handsOnHours !== null)
        next.build_time_hours = value.handsOnHours;
      if (value.printHours !== null) next.print_time_hours = value.printHours;
      return next;
    }
  }
}
