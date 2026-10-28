import { rateLimiter } from "@/lib/rate-limit";

// Limits on sign-in link emails (the owner, 2026-10-28): nobody may use
// the sign-in form to flood someone else's inbox, and the free email plan
// sends 300 emails a day for all of Robotheca. Checked where the email is
// sent (auth.ts, sendMagicLink), so a request straight to Better Auth's
// endpoint meets them too. Kept in memory (src/lib/rate-limit.ts): a
// restart forgets them, and each web process counts on its own.

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** The limits, per window. */
export const SIGN_IN_LIMITS = {
  /** One connection (IP address): over it, the page says so. */
  perVisitorHour: 5,
  /** One inbox, whoever asks: over it, nothing is sent and the page says the same. */
  perAddressHour: 3,
  perAddressDay: 6,
  /** All of Robotheca: room left under the email plan for other emails. */
  totalHour: 60,
  totalDay: 250,
} as const;

/** Why a link was refused, for the sign-in page. */
export type SignInLimitCode = "too_many_links" | "email_busy";

export class SignInLimitError extends Error {
  constructor(readonly code: SignInLimitCode) {
    super(`Sign-in link refused: ${code}`);
    this.name = "SignInLimitError";
  }
}

/** The code of a limit error, also when it comes back wrapped. */
export function signInLimitCode(error: unknown): SignInLimitCode | null {
  for (let e = error, depth = 0; e && depth < 4; depth++) {
    if (e instanceof SignInLimitError) return e.code;
    const message = e instanceof Error ? e.message : "";
    const found = /Sign-in link refused: (too_many_links|email_busy)/.exec(
      message,
    );
    if (found) return found[1] as SignInLimitCode;
    e = (e as { cause?: unknown }).cause;
  }
  return null;
}

/**
 * The counters. `check` counts one request: "send", "skip" (this inbox had
 * enough: nothing is sent, nothing is said) or a SignInLimitError.
 */
export function signInLimits(scale = 1) {
  const n = (limit: number) => limit * scale;
  const visitor = rateLimiter(n(SIGN_IN_LIMITS.perVisitorHour), HOUR);
  const addressHour = rateLimiter(n(SIGN_IN_LIMITS.perAddressHour), HOUR);
  const addressDay = rateLimiter(n(SIGN_IN_LIMITS.perAddressDay), DAY);
  const totalHour = rateLimiter(n(SIGN_IN_LIMITS.totalHour), HOUR);
  const totalDay = rateLimiter(n(SIGN_IN_LIMITS.totalDay), DAY);
  return {
    check(ip: string, email: string, now = Date.now()): "send" | "skip" {
      if (!visitor.allow(ip, now)) throw new SignInLimitError("too_many_links");
      const address = email.trim().toLowerCase();
      if (!addressHour.allow(address, now) || !addressDay.allow(address, now)) {
        return "skip";
      }
      if (!totalHour.allow("all", now) || !totalDay.allow("all", now)) {
        throw new SignInLimitError("email_busy");
      }
      return "send";
    },
  };
}

/** The visitor's address: Caddy replaces any X-Forwarded-For a visitor sends. */
export function clientIp(headers: Headers | null | undefined): string {
  return headers?.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
