"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import {
  CURRENCIES,
  type CurrencyCode,
  currencyForLanguages,
  DEFAULT_CURRENCY,
  isCurrency,
} from "@/lib/money/currencies";
import { formatMoney, formatRateDate } from "@/lib/money/format";

// The visitor's "≈" currency (item 22.10, the owner's choice 4C of
// 2026-11-08). Pages are sent with "≈ €" figures, the same for everyone
// (ready copies); in the browser, each figure switches to the visitor's
// currency: the one they chose (kept in this browser only), else the one
// their browser's languages name (src/lib/money/currencies.ts). Nothing is
// sent anywhere. The rates come from /api/rates, asked only when the
// currency is not the euro. A creator's own price never changes.

const KEY = "robotheca-currency";
const EVENT = "robotheca-currency";

function stored(): CurrencyCode | null {
  try {
    const value = localStorage.getItem(KEY);
    return isCurrency(value) ? value : null;
  } catch {
    return null;
  }
}

let current: CurrencyCode | null = null;

function snapshot(): CurrencyCode {
  current ??=
    stored() ??
    currencyForLanguages(
      navigator.languages?.length ? navigator.languages : [navigator.language],
    );
  return current;
}

function subscribe(changed: () => void) {
  const again = () => {
    current = null;
    changed();
  };
  window.addEventListener(EVENT, again);
  window.addEventListener("storage", again);
  return () => {
    window.removeEventListener(EVENT, again);
    window.removeEventListener("storage", again);
  };
}

/** The visitor's currency; the euro while the page is made on the server. */
export function useCurrency(): CurrencyCode {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULT_CURRENCY);
}

export function chooseCurrency(code: CurrencyCode) {
  try {
    localStorage.setItem(KEY, code);
  } catch {
    // Storage refused (a private window): the choice lasts this page only.
  }
  current = code;
  window.dispatchEvent(new Event(EVENT));
}

interface Rates {
  date: string;
  perEur: Partial<Record<string, number>>;
}

let asked: Promise<Rates | null> | null = null;

function loadRates(): Promise<Rates | null> {
  asked ??= fetch("/api/rates")
    .then((r) => (r.ok ? (r.json() as Promise<Rates>) : null))
    .catch(() => null);
  return asked;
}

function useRates(needed: boolean): Rates | null {
  const [rates, setRates] = useState<Rates | null>(null);
  useEffect(() => {
    if (!needed) return;
    let live = true;
    loadRates().then((r) => {
      if (live) setRates(r);
    });
    return () => {
      live = false;
    };
  }, [needed]);
  return rates;
}

const mountedNever = () => () => {};
/** True once the page runs in the browser (controls that need a script). */
function useMounted(): boolean {
  return useSyncExternalStore(
    mountedNever,
    () => true,
    () => false,
  );
}

/** "€", "$", "£": the symbol written before "≈" amounts. */
export function currencySymbol(code: string): string {
  return (
    new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
    })
      .formatToParts(0)
      .find((p) => p.type === "currency")?.value ?? code
  );
}

/**
 * The approximate figure beside a creator's price, in the visitor's
 * currency. Nothing when that is the price's own currency. Until the rates
 * arrive (or if they cannot), the euro figure the page was sent with.
 */
export function Approx({
  eur,
  from,
  rateDate,
  upTo = false,
  variant,
  className,
}: {
  /** The price in euros at the ECB rate of rateDate. */
  eur: number;
  /** The creator's currency. */
  from: string;
  rateDate: string;
  upTo?: boolean;
  /**
   * short: "≈ $613"; dated: "≈ $613 (ECB rate, 2 Oct 2026)"; long:
   * "approx. $613 (ECB rate, 2 Oct 2026)"; paren: " (≈ $613)".
   */
  variant: "short" | "dated" | "long" | "paren";
  className?: string;
}) {
  const chosen = useCurrency();
  const rates = useRates(chosen !== "EUR");
  const rate = chosen === "EUR" ? 1 : rates?.perEur[chosen];
  const to: string = rate ? chosen : "EUR";
  if (to === from) return null;
  const amount = formatMoney(
    Math.round(rate && to !== "EUR" ? eur * rate : eur),
    to,
  );
  const date = formatRateDate(
    to === "EUR" ? rateDate : (rates?.date ?? rateDate),
  );
  const up = upTo ? "up to " : "";
  if (variant === "paren") {
    return <span className={className}>{` (≈ ${up}${amount})`}</span>;
  }
  if (variant === "short") {
    return <span className={className}>{`≈ ${up}${amount}`}</span>;
  }
  return (
    <span className={className}>
      {variant === "long" ? `${up}approx. ${amount} ` : `≈ ${up}${amount} `}
      <span className="whitespace-nowrap">(ECB rate, {date})</span>
    </span>
  );
}

/** "≈ €" in the rate note, in the visitor's currency. */
export function ApproxSign() {
  return <>≈ {currencySymbol(useCurrency())}</>;
}

/** The currency menu: beside Sort, and behind "Change currency". */
export function CurrencySelect({
  label = "≈ prices in",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const id = useId();
  const chosen = useCurrency();
  const mounted = useMounted();
  // In its place from the first paint, so nothing moves when the page's
  // script starts (it pushed Explore's results down on phones, a layout
  // shift of 0.106, the speed pass of 2026-11-09); inactive until then,
  // since without a script it could do nothing.
  return (
    <span className={className}>
      <label htmlFor={id} className="text-[14px] text-muted-dark">
        {label}
      </label>
      <select
        id={id}
        disabled={!mounted}
        value={chosen}
        onChange={(e) => {
          if (isCurrency(e.target.value)) chooseCurrency(e.target.value);
        }}
        className="min-h-11 rounded-input border border-border-strong bg-card-light px-2 text-[14px] font-semibold text-text-dark"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {currencySymbol(c.code)} {c.code} · {c.name}
          </option>
        ))}
      </select>
    </span>
  );
}

/** "Change currency" after a robot's price: the menu, in place. */
export function ChangeCurrency() {
  const [open, setOpen] = useState(false);
  const mounted = useMounted();
  if (!mounted) return null;
  return open ? (
    <CurrencySelect
      label="≈ prices in"
      className="mt-1 flex flex-wrap items-center gap-2 text-[14px] leading-normal font-normal"
    />
  ) : (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="inline-flex min-h-11 items-center text-[13px] font-semibold text-link underline underline-offset-4 hover:text-link-hover"
    >
      Change currency
    </button>
  );
}
