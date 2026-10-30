import { describe, expect, it } from "vitest";
import {
  checkForm,
  FORM_MAX_MS,
  FORM_MIN_MS,
  formStamp,
} from "@/lib/mail/sign-in-form";
import { isThrowaway, THROWAWAY_SOURCE } from "@/lib/mail/throwaway";

// The sign-in form's checks against bots (docs/SIGNUP_SPAM.md, the owner's
// yes of 2026-10-30): a trap field, a signed minimum time, no throwaway
// domains.

const SECRET = "a-test-secret-of-at-least-32-characters!";
const T = Date.UTC(2026, 9, 30, 22);
const stamp = formStamp(T, SECRET);
const check = (form: { trap: unknown; stamp: unknown }, after: number) =>
  checkForm(form, T + after, SECRET);

describe("checkForm", () => {
  it("lets a person through after 2 seconds, up to an hour", () => {
    expect(check({ trap: "", stamp }, FORM_MIN_MS)).toBe("ok");
    expect(check({ trap: null, stamp }, 30_000)).toBe("ok");
    expect(check({ trap: "", stamp }, FORM_MAX_MS)).toBe("ok");
  });

  it("stops a form sent within 2 seconds of the page", () => {
    expect(check({ trap: "", stamp }, 0)).toBe("fast");
    expect(check({ trap: "", stamp }, FORM_MIN_MS - 1)).toBe("fast");
  });

  it("asks again after an hour", () => {
    expect(check({ trap: "", stamp }, FORM_MAX_MS + 1)).toBe("expired");
  });

  it("stops a filled trap field, whatever the stamp", () => {
    expect(check({ trap: "https://spam.example", stamp }, 30_000)).toBe("trap");
    expect(check({ trap: "x", stamp: null }, 30_000)).toBe("trap");
  });

  it("stops a form without this site's signature", () => {
    expect(check({ trap: "", stamp: null }, 30_000)).toBe("unsigned");
    expect(check({ trap: "", stamp: "" }, 30_000)).toBe("unsigned");
    expect(check({ trap: "", stamp: String(T) }, 30_000)).toBe("unsigned");
    // Signed with another secret.
    expect(
      check(
        { trap: "", stamp: formStamp(T, "another-secret-entirely") },
        30_000,
      ),
    ).toBe("unsigned");
    // A moment moved back to pass the minimum time.
    const [, signature] = stamp.split(".");
    expect(check({ trap: "", stamp: `${T - 10_000}.${signature}` }, 0)).toBe(
      "unsigned",
    );
    expect(check({ trap: "", stamp: `${stamp}.x` }, 30_000)).toBe("unsigned");
  });

  it("never shows the secret itself", () => {
    expect(stamp).not.toContain(SECRET);
    expect(stamp).toMatch(/^\d+\.[A-Za-z0-9_-]+$/);
  });
});

describe("isThrowaway", () => {
  it("knows the common throwaway domains, and the names under them", () => {
    expect(isThrowaway("someone@mailinator.com")).toBe(true);
    expect(isThrowaway("someone@Guerrillamail.COM")).toBe(true);
    expect(isThrowaway("someone@10minutemail.com")).toBe(true);
    expect(isThrowaway("someone@inbox.mailinator.com")).toBe(true);
    expect(isThrowaway("someone@mailinator.com.")).toBe(true);
  });

  it("leaves addresses people keep alone", () => {
    for (const domain of [
      "gmail.com",
      "outlook.com",
      "icloud.com",
      "proton.me",
      "yahoo.co.jp",
      "qq.com",
      "naver.com",
      "gmx.de",
      "duck.com",
      "mozmail.com",
      "example.com",
      "robotheca.org",
    ]) {
      expect(isThrowaway(`someone@${domain}`), domain).toBe(false);
    }
    // A listed name counts at the end of the address only.
    expect(isThrowaway("someone@mailinator.com.example.org")).toBe(false);
  });

  it("comes from the open list, pinned to a commit", () => {
    expect(THROWAWAY_SOURCE.count).toBeGreaterThan(10_000);
    expect(THROWAWAY_SOURCE.source).toMatch(
      /^https:\/\/github\.com\/disposable-email-domains\/disposable-email-domains\/blob\/[0-9a-f]{40}\//,
    );
  });
});

// Links are asked for through the sign-in form only: Better Auth's own web
// address for them is closed (src/lib/auth.ts disabledPaths), so no request
// skips the checks above, while the form's server call still works.
describe("the plugin's web address", () => {
  it("answers 404, and the form's call still sends", async () => {
    const { betterAuth } = await import("better-auth");
    const { memoryAdapter } = await import("better-auth/adapters/memory");
    const { magicLink } = await import("better-auth/plugins");
    const sent: string[] = [];
    const auth = betterAuth({
      baseURL: "http://localhost:3000",
      secret: SECRET,
      database: memoryAdapter({
        user: [],
        session: [],
        account: [],
        verification: [],
      }),
      disabledPaths: ["/sign-in/magic-link"],
      plugins: [
        magicLink({
          sendMagicLink: async ({ email }) => {
            sent.push(email);
          },
        }),
      ],
    });
    const response = await auth.handler(
      new Request("http://localhost:3000/api/auth/sign-in/magic-link", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "bot@example.com" }),
      }),
    );
    expect(response.status).toBe(404);
    expect(sent).toEqual([]);

    await auth.api.signInMagicLink({
      body: { email: "person@example.com" },
      headers: new Headers({ "x-forwarded-for": "1.2.3.4" }),
    });
    expect(sent).toEqual(["person@example.com"]);
    // Loading Better Auth takes a while in the test runner.
  }, 30_000);
});
