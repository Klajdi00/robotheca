"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { saveOwnedPartsAction } from "@/app/parts/actions";
import { RobotImage, NoPhoto } from "@/components/robots/robot-photo";
import { formatMoney } from "@/lib/money/format";
import {
  matchRobots,
  type Need,
  type Owned,
  type RobotMatch,
  type RobotParts,
} from "@/lib/parts/match";
import { partKey } from "@/lib/parts/model-number";
import {
  EMPTY_OWNED,
  isEmpty,
  MAX_OWNED_PARTS,
  MAX_QUANTITY,
  readOwned,
} from "@/lib/parts/owned";
import { TOOLS, toolLabel, type ToolId } from "@/lib/parts/tools";
import { type BudgetFit, byBudget } from "@/lib/workshop";
import { CommissionNote } from "@/components/links/commission-note";

// "What can I build with my parts?": the parts picker, the tools, and the
// robots that match. Signed out, the list lives in this browser only; signed
// in, it is saved to the account (and a browser list moves there once).

const STORAGE_KEY = "robotheca:my-parts:v1";
const SUGGESTIONS = 12;

type Catalogue = Array<{ key: string; label: string; robots: number }>;

type SaveState =
  | "idle"
  | "browser"
  | "browser_unavailable"
  | "saving"
  | "saved"
  | "moved"
  | "error";

// The browser's list as stored text. The server has no browser: its
// snapshot is undefined, and the planner remounts with the list once the
// page runs in the browser.
const noSubscription = () => () => {};
function storedText(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parseStored(text: string | null | undefined): Owned | null {
  if (!text) return null;
  try {
    return readOwned(JSON.parse(text));
  } catch {
    return null;
  }
}

function writeBrowser(owned: Owned | null): boolean {
  try {
    if (owned && !isEmpty(owned)) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(owned));
    } else window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/** My workshop's budget (track C), when the person set one. */
export interface PlannerBudget {
  /** "€200", "$300": as the person wrote it. */
  label: string;
  /** In euros, at the ECB rate of the day. */
  eur: number;
  /** Each robot's cost in euros (null when unknown), by slug. */
  costs: Record<string, number | null>;
}

type PlannerProps = {
  robots: RobotParts[];
  catalogue: Catalogue;
  signedIn: boolean;
  saved: Owned | null;
  budget?: PlannerBudget | null;
};

export function PartsPlanner(props: PlannerProps) {
  const stored = useSyncExternalStore(
    noSubscription,
    storedText,
    () => undefined,
  );
  const browser = useMemo(() => parseStored(stored), [stored]);
  const ready = stored !== undefined;
  return (
    <Planner
      key={ready ? "browser" : "server"}
      {...props}
      browser={ready ? browser : null}
    />
  );
}

function Planner({
  robots,
  catalogue,
  signedIn,
  saved,
  budget = null,
  browser,
}: PlannerProps & { browser: Owned | null }) {
  const local = browser && !isEmpty(browser) ? browser : null;
  // Signed in for the first time with a list in this browser: it moves to
  // the account.
  const moving = signedIn && !saved && local !== null;
  const [owned, setOwned] = useState<Owned>(
    () => (signedIn ? (saved ?? local) : local) ?? EMPTY_OWNED,
  );
  const [query, setQuery] = useState("");
  const [save, setSave] = useState<SaveState>(
    !signedIn && local ? "browser" : moving ? "saving" : "idle",
  );
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!moving) return;
    saveOwnedPartsAction(local).then(
      (r) => {
        if (r.ok) writeBrowser(null);
        setSave(r.ok ? "moved" : "error");
      },
      () => setSave("error"),
    );
  }, [moving, local]);

  // Each change is saved: in this browser, or to the account a moment after
  // the last change.
  const update = (next: Owned) => {
    setOwned(next);
    if (!signedIn) {
      setSave(writeBrowser(next) ? "browser" : "browser_unavailable");
      return;
    }
    setSave("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      saveOwnedPartsAction(next).then(
        (r) => setSave(r.ok ? "saved" : "error"),
        () => setSave("error"),
      );
    }, 600);
  };

  const ownedKeys = new Set(owned.parts.map((p) => p.key));
  // Without a search: the parts several robots use. The others are found by
  // typing (most are chips on one robot's circuit board).
  const suggestions = useMemo(() => {
    const q = partKey(query);
    return catalogue
      .filter(
        (c) => !ownedKeys.has(c.key) && (q ? c.key.includes(q) : c.robots >= 2),
      )
      .slice(0, SUGGESTIONS);
    // ownedKeys is derived from owned.parts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogue, query, owned.parts]);
  const others = catalogue.filter((c) => c.robots < 2).length;

  const result = useMemo(() => matchRobots(robots, owned), [robots, owned]);
  const full = owned.parts.length >= MAX_OWNED_PARTS;

  const addPart = (c: { key: string; label: string }) => {
    if (full || ownedKeys.has(c.key)) return;
    update({
      ...owned,
      parts: [...owned.parts, { key: c.key, label: c.label, quantity: 1 }],
    });
  };
  const setQuantity = (key: string, quantity: number) =>
    update({
      ...owned,
      parts: owned.parts.map((p) => (p.key === key ? { ...p, quantity } : p)),
    });
  const removePart = (key: string) =>
    update({ ...owned, parts: owned.parts.filter((p) => p.key !== key) });
  const toggleTool = (id: ToolId, on: boolean) =>
    update({
      ...owned,
      tools: on ? [...owned.tools, id] : owned.tools.filter((t) => t !== id),
    });

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <div className="flex flex-col gap-6">
        <section
          aria-labelledby="my-parts-title"
          className="rounded-panel border border-border-light bg-card-light p-5"
        >
          <h2 id="my-parts-title" className="text-[19px] font-extrabold">
            Your parts
          </h2>
          <label
            htmlFor="part-search"
            className="mt-3 block text-[13px] font-semibold text-muted-dark"
          >
            Find a part by model number
          </label>
          <input
            id="part-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="STS3215, ESP32-C3, MG995…"
            autoComplete="off"
            className="mt-1.5 h-11 w-full rounded-input border border-border-light px-3 text-[15px]"
          />
          <p
            id="part-suggestions-title"
            className="mt-4 text-[13px] font-semibold text-muted-dark"
          >
            {query ? "Matching parts" : "Parts used by several robots"}
          </p>
          {suggestions.length > 0 && (
            <ul
              aria-labelledby="part-suggestions-title"
              className="mt-2 flex flex-wrap gap-2"
            >
              {suggestions.map((c) => (
                <li key={c.key}>
                  <button
                    type="button"
                    onClick={() => addPart(c)}
                    disabled={full}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-chip border border-border-light bg-bg-light px-3 text-[14px] font-semibold hover:border-accent disabled:opacity-50"
                  >
                    <span aria-hidden="true">+</span>
                    <span className="sr-only">Add </span>
                    {c.label}
                    <span className="font-normal text-muted-dark">
                      · {c.robots} {c.robots === 1 ? "robot" : "robots"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {query && suggestions.length === 0 && (
            <p className="mt-2 text-[14px] text-muted-dark">
              No parts list on Robotheca names this model number.
            </p>
          )}
          {!query && others > 0 && (
            <p className="mt-2 text-[14px] text-muted-dark">
              Type a model number to find the {others} other parts in
              Robotheca&apos;s parts lists.
            </p>
          )}

          {owned.parts.length > 0 && (
            <ul aria-label="Parts you own" className="mt-5 flex flex-col gap-2">
              {owned.parts.map((p) => (
                <li
                  key={p.key}
                  className="flex items-center gap-2 border-t border-border-light pt-2"
                >
                  <span className="min-w-0 flex-1 font-semibold break-words">
                    {p.label}
                  </span>
                  <label className="sr-only" htmlFor={`qty-${p.key}`}>
                    How many {p.label}
                  </label>
                  <input
                    id={`qty-${p.key}`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={MAX_QUANTITY}
                    value={p.quantity}
                    onChange={(e) => {
                      const n = Math.round(Number(e.target.value));
                      if (n >= 1 && n <= MAX_QUANTITY) setQuantity(p.key, n);
                    }}
                    className="h-11 w-20 rounded-input border border-border-light px-2 text-[15px]"
                  />
                  <button
                    type="button"
                    onClick={() => removePart(p.key)}
                    className="inline-flex size-11 items-center justify-center rounded-button text-muted-dark hover:bg-bg-light hover:text-text-dark"
                  >
                    <span aria-hidden="true">✕</span>
                    <span className="sr-only">Remove {p.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {owned.parts.length > 0 && (
            <a
              href="#results"
              className="mt-4 inline-flex min-h-11 items-center font-semibold text-link hover:underline lg:hidden"
            >
              See the robots: {result.now.length} you can build,{" "}
              {result.almost.length} missing a few parts
            </a>
          )}
        </section>

        <fieldset className="rounded-panel border border-border-light bg-card-light p-5">
          <legend className="float-left w-full text-[19px] font-extrabold">
            Your tools
          </legend>
          {TOOLS.map((tool) => (
            <label
              key={tool.id}
              className="clear-left flex min-h-11 items-center gap-3 text-[15px]"
            >
              <input
                type="checkbox"
                checked={owned.tools.includes(tool.id)}
                onChange={(e) => toggleTool(tool.id, e.target.checked)}
                className="size-5 flex-none rounded-chip border border-border-light accent-accent"
              />
              {tool.label}
            </label>
          ))}
        </fieldset>

        <SaveNote state={save} signedIn={signedIn} hasList={!isEmpty(owned)} />
        {!isEmpty(owned) && (
          <button
            type="button"
            onClick={() => update(EMPTY_OWNED)}
            className="inline-flex min-h-11 items-center self-start text-[14px] font-semibold text-link underline-offset-2 hover:underline"
          >
            Clear my parts and tools
          </button>
        )}
      </div>

      <div id="results" className="flex min-w-0 scroll-mt-4 flex-col gap-8">
        {owned.parts.length === 0 ? (
          <p className="rounded-panel border border-dashed border-border-light p-6 text-[16px] text-muted-dark">
            Add the parts you own to see the robots you can build.
          </p>
        ) : (
          <>
            {budget && (
              <p className="flex flex-wrap items-center gap-x-3 border-y border-border-light py-1 text-[15px]">
                <span>
                  Using your workshop: a budget of{" "}
                  <strong>{budget.label}</strong>. Robots within it come first.
                </span>
                <Link
                  href="/account/workshop"
                  className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-link-hover"
                >
                  Change it
                </Link>
              </p>
            )}
            <Results
              id="build-now"
              title="You can build now"
              empty="No robot yet: every one still misses at least one part or tool."
              matches={result.now}
              budget={budget}
            />
            <Results
              id="almost"
              title="Missing only a few parts"
              empty="No robot misses only one to three parts or tools."
              matches={result.almost}
              budget={budget}
            />
          </>
        )}
      </div>
    </div>
  );
}

function SaveNote({
  state,
  signedIn,
  hasList,
}: {
  state: SaveState;
  signedIn: boolean;
  hasList: boolean;
}) {
  const text = {
    idle: hasList
      ? signedIn
        ? "Saved to your account."
        : null
      : signedIn
        ? "Your list will be saved to your account."
        : "Your list stays in this browser. Sign in to save it to your account.",
    browser: "Saved in this browser only. Sign in to save it to your account.",
    browser_unavailable:
      "This browser doesn't let Robotheca keep your list: it will be gone when you leave.",
    saving: "Saving…",
    saved: "Saved to your account.",
    moved: "The list from this browser is now saved to your account.",
    error: "Couldn't save your list. Change something to try again.",
  }[state];
  return (
    <p role="status" className="text-[14px] text-muted-dark">
      {text}{" "}
      {signedIn && hasList && (
        <>
          It&apos;s in{" "}
          <Link
            href="/account"
            className="font-semibold text-link hover:underline"
          >
            Download my data
          </Link>{" "}
          and deleted with your account.
        </>
      )}
    </p>
  );
}

function Results({
  id,
  title,
  empty,
  matches,
  budget,
}: {
  id: string;
  title: string;
  empty: string;
  matches: RobotMatch[];
  budget: PlannerBudget | null;
}) {
  // Within the budget first, then unknown costs, then over (src/lib/workshop.ts).
  const ordered = byBudget(
    matches,
    (m) => budget?.costs[m.robot.slug] ?? null,
    budget?.eur ?? null,
  );
  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-[24px] font-extrabold">
        {title}{" "}
        <span className="font-semibold text-muted-dark">
          ({matches.length})
        </span>
      </h2>
      {matches.length === 0 ? (
        <p className="mt-2 text-[15px] text-muted-dark">{empty}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-4">
          {ordered.map(({ item: m, fit }) => (
            <li key={m.robot.slug}>
              <MatchCard match={m} fit={fit} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function amount(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function MatchCard({
  match,
  fit = null,
}: {
  match: RobotMatch;
  /** Against My workshop's budget, when one is set. */
  fit?: BudgetFit | null;
}) {
  const { robot, matched, missing, missingTools, missingCost } = match;
  const partial = missing.filter((n) => n.have > 0);
  return (
    <article className="flex flex-col gap-4 rounded-card border border-border-light bg-card-light p-4 sm:flex-row">
      <div className="rounded-image relative h-28 w-full flex-none overflow-hidden bg-image-bg sm:w-40">
        {robot.image ? (
          <RobotImage
            src={robot.image.src}
            alt=""
            sizes="160px"
            video={robot.image.video}
            render={robot.image.render}
          />
        ) : (
          <NoPhoto className="h-full" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-[19px] font-extrabold">
          <Link
            href={`/robots/${robot.slug}`}
            prefetch={false}
            className="hover:underline"
          >
            {robot.name}
          </Link>
        </h3>
        {fit === "over" && (
          <p className="mt-1 text-[14px] font-semibold text-warning">
            Over your budget
          </p>
        )}
        {fit === "unknown" && (
          <p className="mt-1 text-[14px] text-muted-dark">
            Its cost is not known, so it can&apos;t be compared with your
            budget.
          </p>
        )}
        {matched.length > 0 && (
          <>
            <p className="mt-1 text-[15px]">
              <span className="font-semibold">Uses your:</span>{" "}
              {matched.map((n) => `${n.label} ×${amount(n.needed)}`).join(", ")}
            </p>
            <details className="mt-1">
              <summary className="inline-flex min-h-11 cursor-pointer items-center text-[14px] font-semibold text-link">
                Check the creator&apos;s lines for these parts
              </summary>
              <ul className="flex flex-col gap-0.5 pb-1 text-[14px] text-muted-dark">
                {matched.flatMap((n) =>
                  n.lines.map((l) => (
                    <li key={l.position}>
                      Line {l.position}: {l.name}
                      {l.quantity !== null && ` (×${amount(l.quantity)})`}
                    </li>
                  )),
                )}
              </ul>
            </details>
          </>
        )}
        {partial.length > 0 && (
          <p className="mt-1 text-[15px]">
            <span className="font-semibold">You have some of:</span>{" "}
            {partial
              .map((n) => `${n.label} (${n.have} of ${amount(n.needed)})`)
              .join(", ")}
          </p>
        )}
        {(missing.length > 0 || missingTools.length > 0) && (
          <MissingList missing={missing} tools={missingTools} />
        )}
        {missingCost && (
          <p className="mt-2 text-[15px]">
            <span className="font-semibold">Missing parts:</span>{" "}
            {formatMoney(missingCost.amount, missingCost.currency)}, prices from
            the creator&apos;s parts list.
          </p>
        )}
        {[...matched, ...missing].some((n) => n.quantityUnstated) && (
          <p className="mt-2 text-[14px] text-muted-dark">
            Some lines don&apos;t state a quantity: each is counted as one.
          </p>
        )}
        <p className="mt-2 text-[14px] text-muted-dark">
          {robot.generic > 0 && (
            <>
              Plus {robot.generic}{" "}
              {robot.generic === 1
                ? "part without a model number"
                : "parts without a model number"}{" "}
              (screws, cables, printed parts…):{" "}
              <Link
                href={`/robots/${robot.slug}#bom`}
                // Robot and software pages are ready copies: Next would fetch every
                // card's page in advance (the owner's capacity fix 3, 2026-10-28).
                prefetch={false}
                className="font-semibold text-link hover:underline"
              >
                see the parts list
              </Link>
              .{" "}
            </>
          )}
          {robot.otherTools.length > 0 && (
            <>The creator also lists: {robot.otherTools.join(", ")}.</>
          )}
        </p>
      </div>
    </article>
  );
}

function MissingList({ missing, tools }: { missing: Need[]; tools: ToolId[] }) {
  return (
    <div className="mt-3">
      <p className="text-[15px] font-semibold">Missing</p>
      <ul className="mt-1 flex flex-col gap-1.5 text-[15px]">
        {missing.map((n) => {
          const short = n.needed - n.have;
          const line = n.lines.find((l) => l.unitPrice !== null) ?? n.lines[0];
          return (
            <li key={n.key} className="border-l-2 border-accent pl-3">
              <span className="font-semibold">
                {amount(short)} × {n.label}
              </span>
              {n.lines.map((l) => (
                <span
                  key={l.position}
                  className="block text-[14px] text-muted-dark"
                >
                  Line {l.position}: {l.name}
                </span>
              ))}
              {line.unitPrice !== null && line.currency && (
                <span className="block text-[14px]">
                  {formatMoney(line.unitPrice, line.currency)} each
                  {line.supplier ? ` at ${line.supplier}` : ""}
                </span>
              )}
              {line.supplierUrl && (
                <a
                  href={line.supplierUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex min-h-11 items-center text-[14px] font-semibold text-link hover:underline"
                >
                  Where the creator buys it
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </li>
          );
        })}
        {tools.map((t) => (
          <li key={t} className="border-l-2 border-accent pl-3 font-semibold">
            A tool: {toolLabel(t)}
          </li>
        ))}
      </ul>
      {/* The owner, 2026-11-06: beside a buy link with Robotheca's code. */}
      {missing.some((n) => {
        const line = n.lines.find((l) => l.unitPrice !== null) ?? n.lines[0];
        return line.supplierUrl && line.ours;
      }) && <CommissionNote className="mt-2 text-[13px] text-muted-dark" />}
    </div>
  );
}
