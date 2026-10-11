import type { ReportReason } from "@/generated/prisma/client";

// What a report holds, and its checks (DSA Art. 16(2)), shared by the form
// in the browser and the server: why (a reason and an explanation), where
// (the page, and a part of it), who (name and email, except for child sexual
// abuse material) and a good-faith statement.

export const REPORT_REASONS: Array<{
  value: ReportReason;
  label: string;
}> = [
  {
    value: "COPYRIGHT",
    label: "Copyright or license: it uses someone's work without permission",
  },
  { value: "PRIVACY", label: "Personal information shown without consent" },
  { value: "DANGEROUS", label: "A weapon or a dangerous product" },
  { value: "MALWARE", label: "Malware or harmful files" },
  { value: "FRAUD", label: "A scam or fraud" },
  { value: "CHILD_ABUSE", label: "Child sexual abuse material" },
  { value: "OTHER_ILLEGAL", label: "Other illegal content" },
  { value: "TERMS", label: "Not illegal, but against the terms of use" },
];

const REASON_VALUES = new Set<string>(REPORT_REASONS.map((r) => r.value));

export const reasonLabel = (reason: ReportReason) =>
  REPORT_REASONS.find((r) => r.value === reason)?.label ?? reason;

/** Name and email may be left out only for this reason (Art. 16(2)(c)). */
export const ANONYMOUS_REASON: ReportReason = "CHILD_ABUSE";

export const EXPLANATION_MIN = 20;
export const EXPLANATION_MAX = 5000;

export interface ReportInput {
  reason: string;
  explanation: string;
  location: string;
  name: string;
  email: string;
  goodFaith: boolean;
}

export type ReportField =
  "reason" | "explanation" | "name" | "email" | "goodFaith";
export type ReportErrors = Partial<Record<ReportField, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateReport(input: ReportInput): ReportErrors {
  const errors: ReportErrors = {};
  if (!REASON_VALUES.has(input.reason)) {
    errors.reason = "Choose what is wrong.";
  }
  const explanation = input.explanation.trim();
  if (explanation.length < EXPLANATION_MIN) {
    errors.explanation = `Explain why, in ${EXPLANATION_MIN} characters or more.`;
  } else if (explanation.length > EXPLANATION_MAX) {
    errors.explanation = `Keep it under ${EXPLANATION_MAX.toLocaleString("en")} characters.`;
  }
  const anonymous = input.reason === ANONYMOUS_REASON;
  const name = input.name.trim();
  const email = input.email.trim();
  if (!anonymous && !name) errors.name = "Enter your name.";
  if (name.length > 100) errors.name = "Keep your name under 100 characters.";
  if (!anonymous && !email) errors.email = "Enter your email address.";
  else if (email && (email.length > 254 || !EMAIL.test(email))) {
    errors.email = "Enter a valid email address.";
  }
  if (!input.goodFaith) {
    errors.goodFaith = "Confirm that your report is accurate and complete.";
  }
  return errors;
}
