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
  /** A range ("$50–60"): its low end; `amount` is the high end. */
  min?: number;
  /** An upper bound stated by the creator: "under $400". */
  under?: boolean;
};

/** "$50–$60" for a range, "under $400" for a bound, else the amount. */
function money(
  amount: number,
  currency: string,
  min?: number,
  under?: boolean,
): string {
  if (under) return `under ${formatMoney(amount, currency)}`;
  return min !== undefined && min < amount
    ? `${formatMoney(min, currency)}–${formatMoney(amount, currency)}`
    : formatMoney(amount, currency);
}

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
  min,
  under,
}: PriceProps) {
  const approx = currency !== "EUR" && eur !== null && rateDate;
  return (
    <span
      className={cx(
        "inline-flex flex-wrap items-baseline gap-x-1.5",
        className,
      )}
    >
      <span>{money(amount, currency, min, under)}</span>
      {approx && (
        <span
          className={cx(
            "text-[12px] font-normal",
            tone === "dark" ? "text-muted" : "text-muted-dark",
          )}
        >
          ≈ {under || (min !== undefined && min < amount) ? "up to " : ""}
          {formatApproxEur(eur)}{" "}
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
  from = false,
  min,
  under,
}: Omit<PriceProps, "tone"> & {
  /** A partial total (src/lib/robots/cost.ts): shown as "from". */
  from?: boolean;
}) {
  const approx = currency !== "EUR" && eur !== null && rateDate;
  return (
    <span className={cx("flex flex-col items-end", className)}>
      <span>
        {from && "from "}
        {money(amount, currency, min, under)}
      </span>
      {approx && (
        <span className="text-[11px] leading-snug font-normal text-muted-dark">
          ≈ {under || (min !== undefined && min < amount) ? "up to " : ""}
          {formatApproxEur(eur)} (ECB rate, {formatRateDate(rateDate)})
        </span>
      )}
    </span>
  );
}
