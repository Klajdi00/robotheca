"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  type SuggestState,
  suggestAction,
} from "@/app/robots/[slug]/suggest/actions";
import type { SuggestionField } from "@/lib/suggestions/fields";
import {
  SOURCE_MAX,
  SOURCE_MIN,
  TOOLS_MAX,
} from "@/lib/suggestions/suggestion";

// The "Suggest a correction" form (track A, B12): one detail at a time
// (chosen on the page before, so it works without JavaScript), the new
// value, where it was read, and "Credit me by my name", unticked. The
// server checks every field again.

const input =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] font-normal text-text aria-[invalid=true]:border-warning";
const primary =
  "inline-flex h-11 items-center self-start rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";
const link = "text-link underline underline-offset-4 hover:text-link-hover";
const hint = "text-[14px] font-normal text-muted";

const LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
] as const;

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="text-[14px] font-semibold text-warning">
      {message}
    </p>
  ) : null;
}

export interface SuggestDefaults {
  currency: string;
  tools: string;
  level: string;
  handsOnHours: string;
  printHours: string;
}

export function SuggestForm({
  slug,
  robotName,
  field,
  userName,
  defaults,
}: {
  slug: string;
  robotName: string;
  field: SuggestionField;
  userName: string;
  defaults: SuggestDefaults;
}) {
  const [state, action, pending] = useActionState<SuggestState, FormData>(
    suggestAction.bind(null, slug),
    {},
  );
  const values = state.values;
  const errors = state.errors ?? {};
  const valueInvalid = errors.value ? true : undefined;
  const valueDescribed = errors.value ? "value-error" : undefined;

  if (state.done) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-3 rounded-card border border-border bg-panel p-5 text-[16px]"
      >
        <h2 className="text-[20px] font-extrabold text-text">
          Thank you: it was sent
        </h2>
        <p>
          A person at Robotheca will read it, check your source and accept or
          decline it.
        </p>
        <Link href={`/robots/${slug}`} className={link}>
          Back to {robotName}
        </Link>
      </div>
    );
  }

  return (
    <form
      method="POST"
      action={action}
      noValidate
      className="flex flex-col gap-6"
    >
      {(state.error || Object.keys(errors).length > 0) && (
        <p
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          {state.error ?? "Please check the fields marked below."}
        </p>
      )}
      <input type="hidden" name="field" value={field} />
      <FieldError id="field-error" message={errors.field} />

      {field === "cost" && (
        <fieldset
          className="flex flex-col gap-3"
          aria-invalid={valueInvalid}
          aria-describedby={valueDescribed}
        >
          <legend className="mb-1 text-[17px] font-bold text-text">
            The total cost to build it
          </legend>
          <div className="flex flex-wrap gap-4">
            <label className="flex w-40 flex-col gap-1 text-[14px] font-semibold">
              Amount
              <input
                name="amount"
                inputMode="decimal"
                autoComplete="off"
                defaultValue={values?.amount}
                aria-invalid={valueInvalid}
                className={input}
              />
            </label>
            <label className="flex w-28 flex-col gap-1 text-[14px] font-semibold">
              Currency
              <input
                name="currency"
                maxLength={3}
                autoComplete="off"
                autoCapitalize="characters"
                defaultValue={values?.currency ?? defaults.currency}
                aria-invalid={valueInvalid}
                aria-describedby="currency-hint"
                className={`${input} uppercase`}
              />
            </label>
          </div>
          <span id="currency-hint" className={hint}>
            The whole robot as built, in the currency of your source: EUR, USD,
            CNY…
          </span>
          <FieldError id="value-error" message={errors.value} />
        </fieldset>
      )}

      {field === "tools" && (
        <label className="flex flex-col gap-1 text-[17px] font-bold text-text">
          The tools you need
          <textarea
            name="tools"
            rows={6}
            defaultValue={values?.tools ?? defaults.tools}
            aria-invalid={valueInvalid}
            aria-describedby={valueDescribed ?? "tools-hint"}
            className={input}
          />
          <span id="tools-hint" className={hint}>
            One per line, the whole list: it replaces the one on the page (
            {TOOLS_MAX} at most).
          </span>
          <FieldError id="value-error" message={errors.value} />
        </label>
      )}

      {field === "level" && (
        <fieldset
          className="flex flex-col gap-2"
          aria-invalid={valueInvalid}
          aria-describedby={valueDescribed}
        >
          <legend className="mb-2 text-[17px] font-bold text-text">
            The level it needs
          </legend>
          {LEVELS.map((l) => (
            <label
              key={l.value}
              className="flex min-h-11 items-center gap-3 text-[15px]"
            >
              <input
                type="radio"
                name="level"
                value={l.value}
                defaultChecked={(values?.level ?? defaults.level) === l.value}
                className="size-5 shrink-0 accent-accent"
              />
              {l.label}
            </label>
          ))}
          <FieldError id="value-error" message={errors.value} />
        </fieldset>
      )}

      {field === "time" && (
        <fieldset
          className="flex flex-col gap-3"
          aria-invalid={valueInvalid}
          aria-describedby={valueDescribed ?? "time-hint"}
        >
          <legend className="mb-1 text-[17px] font-bold text-text">
            The time it takes, in hours
          </legend>
          <div className="flex flex-wrap gap-4">
            <label className="flex w-40 flex-col gap-1 text-[14px] font-semibold">
              Hands-on
              <input
                name="handsOnHours"
                inputMode="decimal"
                autoComplete="off"
                defaultValue={values?.handsOnHours ?? defaults.handsOnHours}
                aria-invalid={valueInvalid}
                className={input}
              />
            </label>
            <label className="flex w-40 flex-col gap-1 text-[14px] font-semibold">
              Printing
              <input
                name="printHours"
                inputMode="decimal"
                autoComplete="off"
                defaultValue={values?.printHours ?? defaults.printHours}
                aria-invalid={valueInvalid}
                className={input}
              />
            </label>
          </div>
          <span id="time-hint" className={hint}>
            One or both; an empty box keeps the page&apos;s figure.
          </span>
          <FieldError id="value-error" message={errors.value} />
        </fieldset>
      )}

      <label className="flex flex-col gap-1 text-[17px] font-bold text-text">
        Where did you read it?
        <textarea
          name="source"
          rows={3}
          maxLength={SOURCE_MAX}
          defaultValue={values?.source}
          aria-invalid={errors.source ? true : undefined}
          aria-describedby={errors.source ? "source-error" : "source-hint"}
          className={input}
        />
        <span id="source-hint" className={hint}>
          A link, or a few words: the creator&apos;s README, a shop page… (
          {SOURCE_MIN} to {SOURCE_MAX} characters). A person checks it before
          anything changes.
        </span>
        <FieldError id="source-error" message={errors.source} />
      </label>

      <label className="flex min-h-11 items-start gap-3 text-[15px]">
        <input
          type="checkbox"
          name="credit"
          value="yes"
          defaultChecked={values?.credit ?? false}
          aria-describedby="credit-hint"
          className="mt-0.5 size-5 shrink-0 accent-accent"
        />
        <span className="flex flex-col gap-1">
          <span className="font-semibold text-text">Credit me by my name</span>
          <span id="credit-hint" className={hint}>
            If it is accepted, the page shows your name on Robotheca ({userName}
            ) beside the correction. Unticked, it says “a Robotheca member”.
          </span>
        </span>
      </label>

      <p className="text-[14px] text-muted">
        What we keep, and for how long:{" "}
        <Link href="/privacy#suggestions" className={link}>
          privacy
        </Link>
        .
      </p>

      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Sending…" : "Send the suggestion"}
      </button>
    </form>
  );
}
