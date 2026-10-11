import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { testMode } from "@/lib/test-mode";

// Sending email (sign-in links, docs/EMAIL_DNS.md). Brevo when configured;
// in test mode the messages go to files the browser tests read; in
// development, without Brevo, the message is printed in the server log.
// In production without Brevo there is no mailer, and email sign-in is
// hidden.

export interface Email {
  to: string;
  subject: string;
  text: string;
  html: string;
  /** Brevo's tag, to tell the kinds apart in its logs (default "sign-in"). */
  tag?: string;
}

export interface Mailer {
  name: "brevo" | "test-outbox" | "console";
  send(email: Email): Promise<void>;
}

/** Test mode: one JSON file per message, read by the browser tests. */
export const TEST_OUTBOX = path.join(process.cwd(), ".test-outbox");

const fileName = (to: string) =>
  `${to.toLowerCase().replace(/[^a-z0-9@._-]/g, "_")}-${Date.now()}.json`;

function testOutbox(): Mailer {
  return {
    name: "test-outbox",
    async send(email) {
      await mkdir(TEST_OUTBOX, { recursive: true });
      await writeFile(
        path.join(TEST_OUTBOX, fileName(email.to)),
        JSON.stringify(email),
      );
    },
  };
}

function console_(): Mailer {
  return {
    name: "console",
    async send(email) {
      console.log(
        `\n[mail, not sent: no BREVO_API_KEY] To: ${email.to}\nSubject: ${email.subject}\n\n${email.text}\n`,
      );
    },
  };
}

/** "Robotheca <no-reply@robotheca.org>" → { name, email }. */
export function parseAddress(value: string): { name?: string; email: string } {
  const m = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  return m ? { name: m[1] || undefined, email: m[2] } : { email: value.trim() };
}

export function brevoMailer(options: {
  apiKey: string;
  from: string;
  replyTo?: string;
  fetchImpl?: typeof fetch;
}): Mailer {
  const fetchImpl = options.fetchImpl ?? fetch;
  return {
    name: "brevo",
    async send(email) {
      const response = await fetchImpl("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": options.apiKey,
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          sender: parseAddress(options.from),
          to: [{ email: email.to }],
          ...(options.replyTo && {
            replyTo: parseAddress(options.replyTo),
          }),
          subject: email.subject,
          textContent: email.text,
          htmlContent: email.html,
          tags: [email.tag ?? "sign-in"],
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        throw new Error(`Brevo answered ${response.status}`);
      }
    },
  };
}

/** The mailer for this process, or null when email cannot be sent. */
export function mailer(): Mailer | null {
  if (testMode()) return testOutbox();
  const apiKey = process.env.BREVO_API_KEY;
  if (apiKey) {
    return brevoMailer({
      apiKey,
      from: process.env.MAIL_FROM || "Robotheca <no-reply@robotheca.org>",
      replyTo: process.env.MAIL_REPLY_TO || undefined,
    });
  }
  return process.env.NODE_ENV === "production" ? null : console_();
}

/** Email sign-in is offered only when sign-in links can be sent. */
export function emailSignInEnabled(): boolean {
  return mailer() !== null;
}
