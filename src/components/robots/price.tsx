import { cx } from "@/lib/cx";
import {
  formatApproxEur,
  formatMoney,
  formatRateDate,
} from "@/lib/money/format";

type PriceProps = {
  amount: number;
  currency: string;
  /** The amount in euros (ECB rate), shown as "≈ €X" for other currencies. */
  eur: number | null;
  rateDate: string | null;
  className?: string;
  /** Muted colour for the "≈" part (depends on the surface). */
  tone?: "dark" | "light";
};

/**
 * A price in its own currency. Non-euro prices also show "≈ €X" with the
 * ECB rate date; the conversion is for comparison only.
 */
export function Price({
  amount,
  currency,
  eur,
  rateDate,
  className,
  tone = "dark",
}: PriceProps) {
  const approx = currency !== "EUR" && eur !== null && rateDate;
  return (
    <span
      className={cx(
        "inline-flex flex-wrap items-baseline gap-x-1.5",
        className,
      )}
    >
      <span>{formatMoney(amount, currency)}</span>
      {approx && (
        <span
          className={cx(
            "text-[12px] font-normal",
            tone === "dark" ? "text-muted" : "text-muted-dark",
          )}
        >
          ≈ {formatApproxEur(eur)}{" "}
          <span className="whitespace-nowrap">
            (ECB rate, {formatRateDate(rateDate)})
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * The same, one line under the other, for narrow columns (robot cards and
 * the list view): the price, then "≈ €X (ECB rate, date)" in small type.
 */
export function PriceLines({
  amount,
  currency,
  eur,
  rateDate,
  className,
}: Omit<PriceProps, "tone">) {
  const approx = currency !== "EUR" && eur !== null && rateDate;
  return (
    <span className={cx("flex flex-col items-end", className)}>
      <span>{formatMoney(amount, currency)}</span>
      {approx && (
        <span className="text-[11px] leading-snug font-normal text-muted-dark">
          ≈ {formatApproxEur(eur)} (ECB rate, {formatRateDate(rateDate)})
        </span>
      )}
    </span>
  );
}
