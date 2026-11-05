"use server";

import { headers } from "next/headers";
import {
  type CorrectionErrors,
  type CorrectionInput,
  correctionsShown,
  createCorrection,
  TEXT_MAX,
  validateCorrection,
} from "@/lib/corrections/correction";
import { db } from "@/lib/db";
import { rateLimiter } from "@/lib/rate-limit";
import { publicRobots } from "@/lib/robots/visibility";
import { getUser } from "@/lib/session";

// "Report outdated info" (item 22.16b): anyone, signed in or not. Ten an
// hour per IP address, counted in memory only (as the Report form).

export interface CorrectionState {
  errors?: CorrectionErrors;
  /** The form's values, kept when it comes back with errors. */
  values?: CorrectionInput;
  error?: string;
  done?: { id: string };
}

const perAddress = rateLimiter(10, 60 * 60 * 1000);

export async function correctionAction(
  slug: string,
  _previous: CorrectionState,
  form: FormData,
): Promise<CorrectionState> {
  if (!correctionsShown()) return { error: "This form is not open yet." };
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const input: CorrectionInput = {
    area: text("area", 40),
    text: text("text", TEXT_MAX + 100),
    email: text("email", 300),
  };
  const errors = validateCorrection(input);
  if (Object.keys(errors).length > 0) return { errors, values: input };

  const robot = await db.robot.findFirst({
    where: publicRobots({ slug }),
    select: { id: true, slug: true },
  });
  if (!robot) return { error: "This robot is no longer on Robotheca." };

  const address =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  if (!perAddress.allow(address)) {
    return {
      values: input,
      error:
        "Too many reports from your connection. Please try again in an hour, or write to us by email.",
    };
  }

  const user = await getUser();
  const done = await createCorrection(db, robot, input, user?.id ?? null);
  return { done };
}
