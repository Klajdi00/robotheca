import { createHmac, timingSafeEqual } from "node:crypto";

// The email sign-in form's checks against bots (docs/SIGNUP_SPAM.md, the
// owner's yes of 2026-10-30), without a third party and without a cookie:
// a hidden trap field that people never fill, and a minimum time between
// the page being shown and the form being sent (the moment is signed with
// the site's secret). A bot that fails them gets the usual "check your
// email" page and nothing is sent. Throwaway domains: throwaway.ts.

/** The trap: a field people never see; simple bots fill every field. */
export const TRAP_FIELD = "website";
/** The signed moment the form was shown. */
export const STAMP_FIELD = "shown";

/** People take longer than this to type an address and press the button. */
export const FORM_MIN_MS = 2_000;
/** After this, the page asks for the address again. */
export const FORM_MAX_MS = 60 * 60 * 1000;

function formKey(secret = process.env.BETTER_AUTH_SECRET): string {
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("BETTER_AUTH_SECRET is not set");
    }
    secret = "robotheca-development-only";
  }
  // A key of its own, so the form never shows anything signed with the
  // session secret itself.
  return createHmac("sha256", secret).update("sign-in-form").digest("hex");
}

function sign(time: string, key: string): string {
  return createHmac("sha256", key).update(time).digest("base64url");
}

/** The value of the form's hidden STAMP_FIELD: "<ms>.<signature>". */
export function formStamp(now = Date.now(), secret?: string): string {
  const time = String(now);
  return `${time}.${sign(time, formKey(secret))}`;
}

export type FormCheck =
  /** A person, as far as we can tell. */
  | "ok"
  /** The trap field was filled. */
  | "trap"
  /** No stamp, or one this site did not sign. */
  | "unsigned"
  /** Sent less than FORM_MIN_MS after the page was shown. */
  | "fast"
  /** Sent more than FORM_MAX_MS after: a person who left the tab open. */
  | "expired";

export function checkForm(
  form: { trap: unknown; stamp: unknown },
  now = Date.now(),
  secret?: string,
): FormCheck {
  if (typeof form.trap === "string" && form.trap !== "") return "trap";
  if (typeof form.stamp !== "string") return "unsigned";
  const [time, signature, extra] = form.stamp.split(".");
  if (!time || !signature || extra !== undefined || !/^\d{1,15}$/.test(time)) {
    return "unsigned";
  }
  const expected = Buffer.from(sign(time, formKey(secret)));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return "unsigned";
  }
  const age = now - Number(time);
  if (age < FORM_MIN_MS) return "fast";
  if (age > FORM_MAX_MS) return "expired";
  return "ok";
}
