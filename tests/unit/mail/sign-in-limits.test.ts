import { describe, expect, it } from "vitest";
import {
  clientIp,
  SIGN_IN_LIMITS,
  SignInLimitError,
  signInLimitCode,
  signInLimits,
} from "@/lib/mail/sign-in-limits";

// Sign-in link emails (the owner, 2026-10-28): nobody may flood someone
// else's inbox through the sign-in form, and the site keeps room under
// its 300 emails a day.

const HOUR = 60 * 60 * 1000;
const T = Date.UTC(2026, 9, 28, 9);

describe("signInLimits", () => {
  it("stops one connection after 5 links an hour, and says so", () => {
    const limits = signInLimits();
    for (let i = 0; i < SIGN_IN_LIMITS.perVisitorHour; i++) {
      expect(limits.check("1.2.3.4", `person${i}@example.com`, T + i)).toBe(
        "send",
      );
    }
    expect(() => limits.check("1.2.3.4", "other@example.com", T + 10)).toThrow(
      SignInLimitError,
    );
    // Another connection is not affected, and the hour passes.
    expect(limits.check("5.6.7.8", "other@example.com", T + 11)).toBe("send");
    expect(limits.check("1.2.3.4", "late@example.com", T + HOUR + 1)).toBe(
      "send",
    );
  });

  it("sends an inbox at most 3 links an hour and 6 a day, whoever asks, without saying so", () => {
    const limits = signInLimits();
    const victim = "Victim@Example.com";
    const sent = (at: number, from: string) => limits.check(from, victim, at);
    expect([1, 2, 3].map((i) => sent(T + i, `10.0.0.${i}`))).toEqual([
      "send",
      "send",
      "send",
    ]);
    // A fourth, from yet another connection: nothing is sent.
    expect(sent(T + 4, "10.0.0.4")).toBe("skip");
    expect(limits.check("10.0.0.5", "victim@example.com", T + 5)).toBe("skip");
    // The next hours: 3 more, then the day is full.
    expect([1, 2, 3].map((i) => sent(T + HOUR + i, `10.0.1.${i}`))).toEqual([
      "send",
      "send",
      "send",
    ]);
    expect(sent(T + 2 * HOUR + 1, "10.0.2.1")).toBe("skip");
  });

  it("keeps the whole site under 60 links an hour", () => {
    const limits = signInLimits();
    for (let i = 0; i < SIGN_IN_LIMITS.totalHour; i++) {
      limits.check(
        `10.1.${Math.floor(i / 4)}.${i % 4}`,
        `p${i}@example.com`,
        T + i,
      );
    }
    let code: string | null = null;
    try {
      limits.check("10.9.9.9", "late@example.com", T + 100);
    } catch (e) {
      code = signInLimitCode(e);
    }
    expect(code).toBe("email_busy");
  });

  it("allows far more in the browser tests", () => {
    const limits = signInLimits(100);
    for (let i = 0; i < 50; i++) {
      expect(limits.check("127.0.0.1", "tester@example.com", T + i)).toBe(
        "send",
      );
    }
  });
});

// The limit is thrown inside Better Auth's sendMagicLink (src/lib/auth.ts):
// the sign-in action must still recognise it when it comes back out.
describe("through Better Auth", () => {
  it("brings the limit's code back to the sign-in action", async () => {
    const { betterAuth } = await import("better-auth");
    const { memoryAdapter } = await import("better-auth/adapters/memory");
    const { magicLink } = await import("better-auth/plugins");
    const auth = betterAuth({
      baseURL: "http://localhost:3000",
      secret: "a-test-secret-of-at-least-32-characters!",
      database: memoryAdapter({
        user: [],
        session: [],
        account: [],
        verification: [],
      }),
      plugins: [
        magicLink({
          sendMagicLink: async () => {
            throw new SignInLimitError("too_many_links");
          },
        }),
      ],
    });
    let caught: unknown = null;
    try {
      await auth.api.signInMagicLink({
        body: { email: "someone@example.com" },
        headers: new Headers({ "x-forwarded-for": "1.2.3.4" }),
      });
    } catch (e) {
      caught = e;
    }
    expect(signInLimitCode(caught)).toBe("too_many_links");
    // Loading Better Auth takes a while in the test runner.
  }, 30_000);
});

describe("signInLimitCode and clientIp", () => {
  it("finds the code, also wrapped by the auth library", () => {
    const error = new SignInLimitError("too_many_links");
    expect(signInLimitCode(error)).toBe("too_many_links");
    expect(signInLimitCode(new Error("Internal error", { cause: error }))).toBe(
      "too_many_links",
    );
    expect(
      signInLimitCode(new Error("API error: Sign-in link refused: email_busy")),
    ).toBe("email_busy");
    expect(signInLimitCode(new Error("network down"))).toBeNull();
  });

  it("reads the visitor's address that Caddy sets", () => {
    expect(
      clientIp(new Headers({ "x-forwarded-for": "9.8.7.6, 10.0.0.1" })),
    ).toBe("9.8.7.6");
    expect(clientIp(new Headers())).toBe("unknown");
    expect(clientIp(undefined)).toBe("unknown");
  });
});
