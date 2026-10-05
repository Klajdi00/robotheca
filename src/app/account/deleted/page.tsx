import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/section";

export const metadata: Metadata = {
  title: "Account deleted",
  robots: { index: false },
};

export default function AccountDeletedPage() {
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-16 sm:py-20">
        <div className="flex max-w-[70ch] flex-col items-start gap-4">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Your account was deleted
          </h1>
          <p className="text-[17px] leading-relaxed text-text-2">
            Your profile, sign-ins, sessions and imports are gone. You can still
            browse Robotheca without an account.
          </p>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110"
          >
            Back to Robotheca
          </Link>
        </div>
      </Container>
    </div>
  );
}
