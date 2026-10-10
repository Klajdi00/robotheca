"use client";

import { useId, useMemo, useState } from "react";
import { cx } from "@/lib/cx";
import {
  formatApproxEur,
  formatMoney,
  formatRateDate,
} from "@/lib/money/format";

export interface BomRow {
  position: number;
  name: string;
  category: "MOTORS" | "ELECTRONICS" | "MECHANICAL" | "SENSORS" | "OTHER";
  quantity: number | null;
  unit: string | null;
  unitPrice: number | null;
  totalPrice: number | null;
  currency: string | null;
  supplier: string | null;
  supplierUrl: string | null;
  euSupplierUrl: string | null;
}

const CATEGORY_NAMES: Record<BomRow["category"], string> = {
  MOTORS: "Motors",
  ELECTRONICS: "Electronics",
  MECHANICAL: "Mechanical",
  SENSORS: "Sensors",
  OTHER: "Other",
};

type Props = {
  rows: BomRow[];
  csvHref: string;
  /** Units per euro for the currencies in this list (ECB), and its date. */
  rates: { date: string; perEur: Record<string, number> } | null;
};

function approxEur(amount: number, currency: string, rates: Props["rates"]) {
  if (currency === "EUR" || !rates?.perEur[currency]) return null;
  return amount / rates.perEur[currency];
}

export function BomTable({ rows, csvHref, rates }: Props) {
  const [category, setCategory] = useState<BomRow["category"] | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const searchId = useId();

  const categories = useMemo(
    () =>
      (Object.keys(CATEGORY_NAMES) as BomRow["category"][])
        .map((c) => [c, rows.filter((r) => r.category === c).length] as const)
        .filter(([, n]) => n > 0),
    [rows],
  );
  const visible = rows.filter(
    (r) =>
      (category === "ALL" || r.category === category) &&
      r.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const hasForeign = rows.some((r) => r.currency && r.currency !== "EUR");

  const filterButton = (active: boolean) =>
    cx(
      "inline-flex min-h-11 items-center rounded-button px-3 text-[13px]",
      active
        ? "bg-accent font-bold text-white"
        : "border border-border-strong text-text-2 hover:text-text",
    );

  return (
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label="Filter by category"
        className="flex flex-wrap gap-1.5"
      >
        <button
          type="button"
          aria-pressed={category === "ALL"}
          onClick={() => setCategory("ALL")}
          className={filterButton(category === "ALL")}
        >
          All ({rows.length})
        </button>
        {categories.length > 1 &&
          categories.map(([c, n]) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={filterButton(category === c)}
            >
              {CATEGORY_NAMES[c]} ({n})
            </button>
          ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <label htmlFor={searchId} className="sr-only">
          Search parts
        </label>
        <input
          id={searchId}
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search parts…"
          className="h-11 min-w-0 flex-[1_1_200px] rounded-input border border-border bg-bg px-3 text-[14px] text-text placeholder:text-muted"
        />
        <a
          href={csvHref}
          download
          className="inline-flex h-11 items-center gap-2 rounded-button border border-border-strong px-3.5 text-[13px] font-semibold text-text hover:bg-panel-2"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          Export parts list (CSV)
        </a>
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} of {rows.length} parts shown
      </p>

      {/* relative: hidden link text stays inside the scrolling area. */}
      <div className="relative -mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[440px] border-collapse text-[14px]">
          <caption className="sr-only">Parts list</caption>
          <thead>
            <tr className="border-b border-border text-left text-[12px] text-muted">
              <th scope="col" className="w-10 px-2 py-2 font-semibold">
                #
              </th>
              <th scope="col" className="px-2 py-2 font-semibold">
                Component
              </th>
              <th scope="col" className="px-2 py-2 font-semibold">
                Quantity
              </th>
              <th scope="col" className="px-2 py-2 font-semibold">
                Est. price
              </th>
              <th scope="col" className="px-2 py-2 font-semibold">
                Supplier
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const price = row.unitPrice ?? row.totalPrice;
              const eur =
                price !== null && row.currency
                  ? approxEur(price, row.currency, rates)
                  : null;
              const link = row.euSupplierUrl ?? row.supplierUrl;
              return (
                <tr
                  key={row.position}
                  className="border-b border-border/70 align-top"
                >
                  <td className="px-2 py-2.5 text-muted">{row.position}</td>
                  <td className="px-2 py-2.5">{row.name}</td>
                  <td className="px-2 py-2.5 whitespace-nowrap">
                    {row.quantity ?? "–"}
                    {row.unit && ` ${row.unit}`}
                  </td>
                  <td className="px-2 py-2.5 whitespace-nowrap">
                    {price !== null && row.currency ? (
                      <>
                        {formatMoney(price, row.currency)}
                        {row.unitPrice === null && (
                          <span className="text-muted"> total</span>
                        )}
                        {eur !== null && (
                          <span className="block text-[12px] text-muted">
                            ≈ {formatApproxEur(eur)}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-muted">–</span>
                    )}
                  </td>
                  <td className="px-2 py-1.5">
                    {link ? (
                      <a
                        href={link}
                        rel="noopener noreferrer nofollow"
                        target="_blank"
                        className="inline-flex min-h-11 items-center gap-1.5 text-link underline-offset-4 hover:text-link-hover hover:underline"
                      >
                        {row.supplier ?? "Supplier"}
                        <span className="sr-only">
                          : buy {row.name}
                          {row.euSupplierUrl ? " (EU shop)" : ""}, opens in a
                          new tab
                        </span>
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          aria-hidden="true"
                        >
                          <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                        </svg>
                      </a>
                    ) : (
                      <span className="text-text-2">{row.supplier ?? "–"}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visible.length === 0 && (
          <p className="px-2 py-4 text-[14px] text-muted">
            No part matches “{search}”.
          </p>
        )}
      </div>

      {hasForeign && rates && (
        <p className="text-[12px] text-muted">
          ≈ € amounts use the ECB reference rate of {formatRateDate(rates.date)}
          , for comparison only.
        </p>
      )}
    </div>
  );
}
