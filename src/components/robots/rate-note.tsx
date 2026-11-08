import { cx } from "@/lib/cx";
import { formatRateDate } from "@/lib/money/format";
import { ApproxSign } from "./currency";

// The exchange rate's date, written once at the bottom of a page with prices
// (the owner, 2026-10-28: "≈ €" on cards and tables, the rate date written
// in the footer). The creator's figure always comes first.
export function RateNote({
  rateDate,
  className,
}: {
  rateDate: string | null;
  className?: string;
}) {
  if (!rateDate) return null;
  return (
    <p className={cx("text-[13px] leading-normal text-muted-dark", className)}>
      <ApproxSign /> values are approximate, converted at the ECB euro reference
      rate of {formatRateDate(rateDate)}. The creator&apos;s original price
      always comes first.
    </p>
  );
}
