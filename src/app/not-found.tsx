import Link from "next/link";
import { Section } from "@/components/layout/section";

export default function NotFound() {
  return (
    <Section tone="dark" className="py-20">
      <h1 className="text-[42px] leading-tight font-extrabold">
        Page not found
      </h1>
      <p className="mt-3 max-w-[54ch] text-[17px] text-text-2">
        This page does not exist, or it is not built yet.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110"
      >
        Back to home
      </Link>
    </Section>
  );
}
