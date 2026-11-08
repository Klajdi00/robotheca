import { cx } from "@/lib/cx";
import { formatCostAmount } from "@/lib/money/format";
import { Approx, ChangeCurrency } from "./currency";

type PriceProps = {
  amount: number;
  currency: string;
  /** The amount in euros (ECB rate), shown as "approx. €X" for other currencies. */
  eur: number | null;
  rateDate: string | null;
  className?: string;
  /** Muted colour for the "approx." part (depends on the surface). */
  tone?: "dark" | "light";
  /** A range ("$50–60"): its low end; `amount` is the high end. */
  min?: number;
  /** An upper bound stated by the creator: "under $400". */
  under?: boolean;
  /** "Change currency" after the figure (the robot page's spec sheet). */
  changeable?: boolean;
};

/**
 * A price in its own currency, then "approx. €X" with the ECB rate date in
 * the visitor's currency (currency.tsx; nothing when it is the price's
 * own); the conversion is for comparison only. Narrow places
 * (cards, list rows, parts tables) keep "≈ €X" (the owner, 2026-10-28).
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
  changeable = false,
}: PriceProps) {
  const upTo = under || (min !== undefined && min < amount);
  return (
    <span
      className={cx(
        "inline-flex flex-wrap items-baseline gap-x-1.5",
        className,
      )}
    >
      <span>{formatCostAmount(amount, currency, min, under)}</span>
      {eur !== null && rateDate && (
        <Approx
          eur={eur}
          from={currency}
          rateDate={rateDate}
          upTo={upTo}
          variant="long"
          className={cx(
            "text-[12px] font-normal",
            tone === "dark" ? "text-muted" : "text-muted-dark",
          )}
        />
      )}
      {changeable && eur !== null && rateDate && <ChangeCurrency />}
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
  const upTo = under || (min !== undefined && min < amount);
  return (
    <span className={cx("flex flex-col items-end", className)}>
      <span>
        {from && "from "}
        {formatCostAmount(amount, currency, min, under)}
      </span>
      {eur !== null && rateDate && (
        <Approx
          eur={eur}
          from={currency}
          rateDate={rateDate}
          upTo={upTo}
          variant="dated"
          className="text-[11px] leading-snug font-normal text-muted-dark"
        />
      )}
    </span>
  );
}
