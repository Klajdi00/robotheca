import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/section";

export const metadata: Metadata = {
  title: "Check your email",
  robots: { index: false },
};

// The same page whatever the address: whether it has an account, or the
// per-address limit held the link back, is never shown.
export default function CheckEmailPage() {
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-16 sm:py-20">
        <div className="flex max-w-[60ch] flex-col items-start gap-4">
          <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold">
            Check your email
          </h1>
          <p role="status" className="text-[17px] leading-relaxed text-text-2">
            If this address can sign in, we sent it a link. The link works once,
            within 10 minutes.
          </p>
          <p className="text-[15px] text-muted">
            Nothing after a few minutes? Look in your spam folder, or{" "}
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-link-hover"
            >
              ask for a new link
            </Link>
            .
          </p>
        </div>
      </Container>
    </div>
  );
}
