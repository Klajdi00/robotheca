import Link from "next/link";
import { inlineLink } from "@/components/robots/page-ui";

// The owner's line, beside every "what to buy" list and buy button that
// carries Robotheca's code (2026-11-06): shown only there, never where no
// link earns anything (src/lib/links/affiliate.ts).
export const COMMISSION_LINE =
  "Some links earn Robotheca a small commission, at no extra cost to you.";

export function CommissionNote({ className }: { className?: string }) {
  return (
    <p className={className}>
      {COMMISSION_LINE}{" "}
      <Link href="/how-robotheca-earns" className={inlineLink}>
        How Robotheca earns
      </Link>
    </p>
  );
}
