"use client";

import { Fragment, useId, useMemo, useState } from "react";
import { shopLink, shopName } from "@/lib/bom/shop";
import { cx } from "@/lib/cx";
import { formatMoney, formatRateDate } from "@/lib/money/format";
import { Approx, ApproxSign, useCurrency } from "./currency";

// The parts list (the redesign's section A, "What to buy", docs/design/
// Robotheca SO-101.dc.html): each line's quantity in condensed figures, the
// unit price, the line's amount and its shop; a double rule above the
// total. A table on wide screens, a list of lines on phones (nothing
// scrolls sideways). Filters by category, a search, and "Robots to build"
// (the teacher's mission, 2026-10-21) for long lists.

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
  /** The creator's heading above the line, and what it is for. */
  section: string | null;
  group: string | null;
}

/** What a section's tag says (src/lib/bom/parse.ts BomGroup). */
const GROUP_TAGS: Record<string, string> = {
  optional: "Optional, not in the total",
  tools: "Tools, not in the total",
  option: "One option: choose one",
};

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
  /** The parts total for one robot, when the list gives one. */
  total?: { amount: number; currency: string; partial?: boolean } | null;
};

/** The amount in euros; shown as "≈" in the visitor's currency (currency.tsx). */
function approxEur(amount: number, currency: string, rates: Props["rates"]) {
  if (currency === "EUR") return rates ? amount : null;
  if (!rates?.perEur[currency]) return null;
  return amount / rates.perEur[currency];
}

/** At most this many robots at once ("build N robots", a class of 30). */
export const MAX_ROBOTS = 100;

/** A quantity times the number of robots, without float noise. */
const times = (quantity: number, robots: number) =>
  Math.round(quantity * robots * 1000) / 1000;

/** The line's amount for one robot: unit price × quantity, or its total. */
function lineAmount(row: BomRow): number | null {
  if (row.unitPrice !== null) {
    return row.quantity === null ? null : row.unitPrice * row.quantity;
  }
  return row.totalPrice;
}

/** Long lists get the category filter and the search. */
const TOOLS_FROM = 9;

export function BomTable({ rows, csvHref, rates, total = null }: Props) {
  const [category, setCategory] = useState<BomRow["category"] | "ALL">("ALL");
  const [search, setSearch] = useState("");
  // How many robots to order parts for (the teacher's mission, 2026-10-21).
  const [robots, setRobots] = useState(1);
  const searchId = useId();
  const robotsId = useId();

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
  const chosen = useCurrency();
  const hasForeign = rows.some((r) => r.currency && r.currency !== chosen);
  const long = rows.length >= TOOLS_FROM;

  const money = (amount: number, currency: string) => (
    <>
      {formatMoney(amount, currency)}
      {rates && approxEur(amount, currency, rates) !== null && (
        <Approx
          eur={approxEur(amount, currency, rates)!}
          from={currency}
          rateDate={rates.date}
          variant="short"
          className="block text-[12px] font-normal text-muted"
        />
      )}
    </>
  );
  const shop = (row: BomRow, className: string) => {
    const link = shopLink(row);
    if (!link) {
      return <span className="text-muted">{row.supplier ?? "–"}</span>;
    }
    return (
      <a
        href={link}
        rel="noopener noreferrer nofollow"
        target="_blank"
        className={cx(
          "inline-flex min-h-11 items-center gap-1 font-semibold underline-offset-4 hover:text-link-hover hover:underline",
          className,
        )}
      >
        {shopName(link, row.supplier)}
        <span className="sr-only">
          : buy {row.name}
          {row.euSupplierUrl ? " (EU shop)" : ""}, opens in a new tab
        </span>
        <span aria-hidden="true">↗</span>
      </a>
    );
  };
  const quantity = (row: BomRow) =>
    row.quantity === null ? (
      <span className="text-muted">–</span>
    ) : (
      <>
        <span aria-hidden="true">×</span>
        {times(row.quantity, robots)}
        {row.unit && (
          <span className="text-[13px] font-semibold [font-stretch:100%]">
            {" "}
            {row.unit}
          </span>
        )}
      </>
    );
  // The creator's heading, when the section changes.
  const headingAt = (i: number) =>
    visible[i].section !== null &&
    (i === 0 || visible[i - 1].section !== visible[i].section);
  const groupTag = (row: BomRow) =>
    row.group && GROUP_TAGS[row.group] ? (
      <span className="ml-2 text-[13px] font-normal text-muted">
        {GROUP_TAGS[row.group]}
      </span>
    ) : null;

  const tab = (active: boolean) =>
    cx(
      "inline-flex min-h-11 items-center border-b-2 text-[14px]",
      active
        ? "border-text font-bold text-text"
        : "border-transparent text-muted hover:text-text",
    );
  const totalAmount = total ? total.amount * robots : null;

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2 border-b border-border">
        {long && categories.length > 1 && (
          <div
            role="group"
            aria-label="Filter by category"
            className="flex flex-wrap gap-x-4"
          >
            <button
              type="button"
              aria-pressed={category === "ALL"}
              onClick={() => setCategory("ALL")}
              className={tab(category === "ALL")}
            >
              All ({rows.length})
            </button>
            {categories.map(([c, n]) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={tab(category === c)}
              >
                {CATEGORY_NAMES[c]} ({n})
              </button>
            ))}
          </div>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
          {long && (
            <>
              <label htmlFor={searchId} className="sr-only">
                Search parts
              </label>
              <input
                id={searchId}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search parts…"
                className="h-11 w-[200px] max-w-full min-w-0 rounded-input border border-border-strong bg-bg px-3 text-[14px] text-text placeholder:text-muted"
              />
            </>
          )}
          <label
            htmlFor={robotsId}
            className="inline-flex h-11 items-center gap-2 text-[14px] text-muted"
          >
            Robots to build
            <input
              id={robotsId}
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_ROBOTS}
              value={robots}
              onChange={(e) =>
                setRobots(
                  Math.min(
                    MAX_ROBOTS,
                    Math.max(1, Math.floor(Number(e.target.value)) || 1),
                  ),
                )
              }
              className="h-11 w-20 rounded-input border border-border-strong bg-bg px-3 text-[14px] text-text"
            />
          </label>
          <a
            href={robots > 1 ? `${csvHref}?robots=${robots}` : csvHref}
            download
            className="inline-flex min-h-11 items-center text-[14px] font-bold underline underline-offset-4 hover:text-link-hover"
          >
            Export CSV
            <span className="sr-only"> (parts list)</span>
          </a>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} of {rows.length} parts shown
        {robots > 1 ? `, quantities for ${robots} robots` : ""}
      </p>
      {robots > 1 && (
        <p className="pt-2 text-[14px] text-muted">
          Quantities for {robots} robots. Prices stay per piece; packs may cover
          several robots.
        </p>
      )}

      {/* Wide screens: the table. */}
      <table className="hidden w-full border-collapse min-[820px]:table">
        <caption className="sr-only">Parts list</caption>
        <thead>
          <tr className="border-b border-border text-left text-[13px] font-semibold text-muted">
            <th scope="col" className="w-14 py-2.5 pr-4 font-semibold">
              Item
            </th>
            <th scope="col" className="py-2.5 pr-4 font-semibold">
              Part
            </th>
            <th scope="col" className="w-[88px] py-2.5 pr-4 font-semibold">
              Qty
            </th>
            <th
              scope="col"
              className="w-[110px] py-2.5 pr-4 text-right font-semibold"
            >
              Unit price
            </th>
            <th
              scope="col"
              className="w-[120px] py-2.5 pr-4 text-right font-semibold"
            >
              Amount
            </th>
            <th
              scope="col"
              className="w-[150px] py-2.5 text-right font-semibold"
            >
              Source
            </th>
          </tr>
        </thead>
        <tbody>
          {visible.map((row, i) => {
            const amount = lineAmount(row);
            return (
              <Fragment key={row.position}>
                {headingAt(i) && (
                  <tr className="border-b border-border">
                    <th
                      scope="colgroup"
                      colSpan={6}
                      className="pt-5 pb-2 text-left text-[15px] font-bold"
                    >
                      {row.section}
                      {groupTag(row)}
                    </th>
                  </tr>
                )}
                <tr className="border-b border-border align-baseline">
                  <td className="py-[13px] pr-4 text-[14px] font-semibold text-muted">
                    {String(row.position).padStart(2, "0")}
                  </td>
                  <td className="py-[13px] pr-4 text-[16px]">{row.name}</td>
                  <td className="py-[13px] pr-4 text-[26px] leading-[0.9] font-extrabold whitespace-nowrap [font-stretch:62%]">
                    {quantity(row)}
                  </td>
                  <td className="py-[13px] pr-4 text-right text-[15px] whitespace-nowrap text-muted">
                    {row.unitPrice !== null && row.currency ? (
                      formatMoney(row.unitPrice, row.currency)
                    ) : (
                      <span>–</span>
                    )}
                  </td>
                  <td className="py-[13px] pr-4 text-right text-[16px] font-bold whitespace-nowrap">
                    {amount !== null && row.currency ? (
                      money(amount * robots, row.currency)
                    ) : (
                      <span className="font-normal text-muted">–</span>
                    )}
                  </td>
                  <td className="py-1 text-right text-[15px]">
                    {shop(row, "justify-end")}
                  </td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>

      {/* Phones: one block per line. */}
      <ul aria-label="Parts list" className="min-[820px]:hidden">
        {visible.map((row, i) => {
          const amount = lineAmount(row);
          return (
            <Fragment key={row.position}>
              {headingAt(i) && (
                <li className="border-b border-border pt-5 pb-2 text-[15px] font-bold">
                  {row.section}
                  {groupTag(row)}
                </li>
              )}
              <li className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 border-b border-border py-[11px]">
                <span className="row-span-2 text-[26px] leading-[0.9] font-extrabold [font-stretch:62%]">
                  {quantity(row)}
                </span>
                <span className="text-[15px] [overflow-wrap:anywhere]">
                  {row.name}
                </span>
                <span className="text-right text-[15px] font-bold whitespace-nowrap">
                  {amount !== null && row.currency ? (
                    money(amount * robots, row.currency)
                  ) : (
                    <span className="font-normal text-muted">–</span>
                  )}
                </span>
                <span className="col-start-2 col-end-4 flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted">
                  {row.unitPrice !== null && row.currency && (
                    <span>
                      {formatMoney(row.unitPrice, row.currency)} each ·
                    </span>
                  )}
                  {shop(row, "text-text")}
                </span>
              </li>
            </Fragment>
          );
        })}
      </ul>

      {visible.length === 0 && (
        <p className="py-4 text-[14px] text-muted">
          No part matches “{search}”.
        </p>
      )}

      {total && totalAmount !== null && category === "ALL" && !search && (
        <div className="mt-[3px] flex flex-wrap items-baseline justify-between gap-4 border-t-[3px] border-double border-text pt-3.5">
          <span className="text-[17px] font-bold">
            {total.partial ? "Priced parts" : "Total"} for{" "}
            {robots === 1 ? "one robot" : `${robots} robots`}
          </span>
          <span className="text-right text-[clamp(36px,3.4vw,48px)] leading-none font-extrabold [font-stretch:62%]">
            {formatMoney(totalAmount, total.currency)}
            {rates &&
              approxEur(totalAmount, total.currency, rates) !== null && (
                <Approx
                  eur={approxEur(totalAmount, total.currency, rates)!}
                  from={total.currency}
                  rateDate={rates.date}
                  variant="short"
                  className="block text-[14px] leading-normal font-semibold text-muted [font-stretch:100%]"
                />
              )}
          </span>
        </div>
      )}

      {hasForeign && rates && (
        <p className="mt-3 text-[13px] text-muted">
          <ApproxSign /> amounts use the ECB reference rate of{" "}
          {formatRateDate(rates.date)}, for comparison only.
        </p>
      )}
    </div>
  );
}
