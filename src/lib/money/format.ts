// Money is always shown with its own currency: "€545.80", "$972.06".

export function formatMoney(amount: number, currency: string): string {
  const whole = Number.isInteger(amount);
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // Unknown code: show it plainly rather than guessing a symbol.
    return `${amount.toFixed(whole ? 0 : 2)} ${currency}`;
  }
}

/** "$50–$60" for a range, "under $400" for a bound, else the amount. */
export function formatCostAmount(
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

/** "€866": rounded euros for "≈" amounts, where cents would suggest precision. */
export function formatApproxEur(amount: number): string {
  return formatMoney(Math.round(amount), "EUR");
}

/** "2 Oct 2026" */
export function formatRateDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}
