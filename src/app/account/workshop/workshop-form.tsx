"use client";

import { useActionState } from "react";
import { CURRENCIES } from "@/lib/money/currencies";
import { TOOLS } from "@/lib/parts/tools";
import type { Budget } from "@/lib/workshop";
import { saveWorkshopAction, type WorkshopState } from "./actions";

// My workshop's form (track C): the budget and the tools, saved together.
// The Save button stays at the bottom of the screen on phones.

const field =
  "h-11 rounded-input border border-border-strong bg-card-light px-3 text-[16px] text-text-dark";

export function WorkshopForm({
  budget,
  tools,
  defaultCurrency,
}: {
  budget: Budget | null;
  tools: string[];
  /** The currency offered when no budget is set yet. */
  defaultCurrency: string;
}) {
  const [state, action, saving] = useActionState<WorkshopState, FormData>(
    saveWorkshopAction,
    {},
  );
  return (
    <form action={action} method="post" className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3 border-t-2 border-text-dark pt-3">
        <legend className="float-left w-full text-[22px] font-extrabold">
          Your budget
        </legend>
        <p className="clear-left text-[15px] text-muted-dark">
          &ldquo;What can I build?&rdquo; shows the robots within it first.
          Costs in other currencies are compared at the ECB rate of the day.
          Leave it empty for no budget.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5 text-[14px] font-bold">
            Amount
            <input
              name="budget"
              inputMode="numeric"
              autoComplete="off"
              defaultValue={budget?.amount ?? ""}
              aria-describedby={state.error ? "workshop-error" : undefined}
              className={`${field} w-40`}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[14px] font-bold">
            Currency
            <select
              name="currency"
              defaultValue={budget?.currency ?? defaultCurrency}
              className={field}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} · {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset className="flex flex-col border-t-2 border-text-dark pt-3">
        <legend className="float-left w-full text-[22px] font-extrabold">
          Your tools
        </legend>
        <p className="clear-left mb-1 text-[15px] text-muted-dark">
          The same list as on &ldquo;What can I build?&rdquo;.
        </p>
        {TOOLS.map((tool) => (
          <label
            key={tool.id}
            className="flex min-h-11 items-center gap-3 border-b border-border-light text-[15px]"
          >
            <input
              type="checkbox"
              name="tool"
              value={tool.id}
              defaultChecked={tools.includes(tool.id)}
              className="size-5 flex-none accent-accent"
            />
            {tool.label}
          </label>
        ))}
      </fieldset>

      <div className="sticky bottom-0 -mx-[clamp(20px,4vw,56px)] flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-light bg-bg-light/95 px-[clamp(20px,4vw,56px)] py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center rounded-button bg-accent px-6 font-bold text-white hover:brightness-90 disabled:opacity-70"
        >
          {saving ? "Saving…" : "Save"}
        </button>
        {state.saved && !saving && (
          <p role="status" className="text-[15px] font-semibold">
            Saved.
          </p>
        )}
        {state.error && !saving && (
          <p
            id="workshop-error"
            role="alert"
            className="text-[15px] text-text-dark"
          >
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}
