import { afterEach, describe, expect, it, vi } from "vitest";
import {
  brevoMailer,
  emailSignInEnabled,
  mailer,
  parseAddress,
} from "@/lib/mail";
import { signInEmail } from "@/lib/mail/sign-in-link";

// Email sign-in links (Phase 6, docs/EMAIL_DNS.md).

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("mailer", () => {
  it("uses files in test mode, Brevo when configured, the log in development only", () => {
    vi.stubEnv("ROBOTHECA_TEST_MODE", "1");
    vi.stubEnv("BREVO_API_KEY", "key");
    expect(mailer()?.name).toBe("test-outbox");

    vi.stubEnv("ROBOTHECA_TEST_MODE", "");
    expect(mailer()?.name).toBe("brevo");

    vi.stubEnv("BREVO_API_KEY", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(mailer()?.name).toBe("console");

    // In production without Brevo, email sign-in is not offered at all.
    vi.stubEnv("NODE_ENV", "production");
    expect(mailer()).toBeNull();
    expect(emailSignInEnabled()).toBe(false);
  });

  it("reads sender addresses", () => {
    expect(parseAddress("Robotheca <no-reply@robotheca.org>")).toEqual({
      name: "Robotheca",
      email: "no-reply@robotheca.org",
    });
    expect(parseAddress(" contact@robotheca.org ")).toEqual({
      email: "contact@robotheca.org",
    });
  });

  it("sends through Brevo's transactional API, and fails loudly when refused", async () => {
    const fetchImpl = vi.fn(async () => new Response("{}", { status: 201 }));
    const mail = brevoMailer({
      apiKey: "secret-key",
      from: "Robotheca <no-reply@robotheca.org>",
      replyTo: "contact@robotheca.org",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    await mail.send({
      to: "ana@example.com",
      subject: "S",
      text: "T",
      html: "<p>H</p>",
    });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect((init.headers as Record<string, string>)["api-key"]).toBe(
      "secret-key",
    );
    expect(JSON.parse(init.body as string)).toEqual({
      sender: { name: "Robotheca", email: "no-reply@robotheca.org" },
      to: [{ email: "ana@example.com" }],
      replyTo: { email: "contact@robotheca.org" },
      subject: "S",
      textContent: "T",
      htmlContent: "<p>H</p>",
      tags: ["sign-in"],
    });

    fetchImpl.mockResolvedValueOnce(new Response("{}", { status: 401 }));
    await expect(
      mail.send({ to: "a@b.c", subject: "S", text: "T", html: "H" }),
    ).rejects.toThrow("Brevo answered 401");
  });
});

describe("the sign-in email", () => {
  it("gives the link in text and HTML, escaped, and says how long it works", () => {
    const url =
      'https://robotheca.org/api/auth/magic-link/verify?token=a&x="<b>';
    const email = signInEmail("ana@example.com", url);
    expect(email.to).toBe("ana@example.com");
    expect(email.text).toContain(url);
    expect(email.text).toContain("10 minutes");
    expect(email.html).not.toContain('"<b>');
    expect(email.html).toContain("&quot;&lt;b&gt;");
  });
});
