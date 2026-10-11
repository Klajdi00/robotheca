"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { mailer } from "@/lib/mail";
import { rateLimiter } from "@/lib/rate-limit";
import {
  type ReportErrors,
  type ReportInput,
  validateReport,
} from "@/lib/reports/reasons";
import { createReport } from "@/lib/reports/report";
import { publicRobots } from "@/lib/robots/visibility";
import { getUser } from "@/lib/session";
import { siteUrl } from "@/lib/site";

// The Report form's action (DSA Art. 16). Anyone may report, signed in or
// not. Ten reports an hour per IP address, counted in memory only.

export interface ReportState {
  errors?: ReportErrors;
  /** The form's values, kept when it comes back with errors. */
  values?: ReportInput;
  error?: string;
  done?: { id: string; receiptSent: boolean };
}

const perAddress = rateLimiter(10, 60 * 60 * 1000);

export async function reportAction(
  slug: string,
  _previous: ReportState,
  form: FormData,
): Promise<ReportState> {
  const text = (key: string, max: number) =>
    String(form.get(key) ?? "").slice(0, max);
  const input: ReportInput = {
    reason: text("reason", 40),
    explanation: text("explanation", 6000),
    location: text("location", 300),
    name: text("name", 200),
    email: text("email", 300),
    goodFaith: form.get("goodFaith") === "on",
  };
  const errors = validateReport(input);
  if (Object.keys(errors).length > 0) return { errors, values: input };

  const robot = await db.robot.findFirst({
    where: publicRobots({ slug }),
    select: { id: true, slug: true, name: true },
  });
  if (!robot) return { error: "This robot is no longer on Robotheca." };

  const address =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  if (!perAddress.allow(address)) {
    return {
      values: input,
      error: `Too many reports from your connection. Please try again in an hour, or write to us by email.`,
    };
  }

  const user = await getUser();
  const done = await createReport(
    { db, mailer: mailer(), siteUrl },
    robot,
    input,
    user?.id ?? null,
  );
  return { done };
}
