"use client";

import { useActionState } from "react";
import { type ReviewState, reviewAction } from "@/app/admin/software/actions";
import type { ReviewInput } from "@/lib/software/review";

// The review of one catalogue entry on /admin/software (Phase 10, step 6),
// pre-filled with the lead's recommendation when there is one, so the
// owner confirms or changes it. Saving computes commercial use again.

const field =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] text-text aria-[invalid=true]:border-warning";
const primary =
  "inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";
const fieldError = "text-[14px] font-semibold text-warning";
const label = "flex flex-col gap-1.5 text-[15px] font-bold";
const hint = "text-[13px] font-normal text-muted";

export interface ReviewDefaults extends ReviewInput {
  /** Licenses the README names that the files do not, for the checkbox. */
  conflicts: string[];
}

const DIFFICULTIES = [
  ["BEGINNER", "Beginner"],
  ["INTERMEDIATE", "Intermediate"],
  ["ADVANCED", "Advanced"],
  ["REFERENCE_STACK", "Reference stack: not buildable at home"],
] as const;

export function ReviewForm({
  softwareId,
  slug,
  defaults,
  fromRecommendation,
}: {
  softwareId: string;
  slug: string;
  defaults: ReviewDefaults;
  /** The values come from the lead's recommendation, not yet confirmed. */
  fromRecommendation: boolean;
}) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(
    reviewAction.bind(null, softwareId),
    {},
  );
  const values = state.values ?? defaults;
  const errors = state.errors ?? {};
  const id = (name: string) => `${slug}-${name}`;
  const error = (name: keyof ReviewInput) =>
    errors[name] ? (
      <span id={id(`${name}-error`)} className={fieldError}>
        {errors[name]}
      </span>
    ) : null;
  const invalid = (name: keyof ReviewInput) =>
    errors[name]
      ? { "aria-invalid": true, "aria-describedby": id(`${name}-error`) }
      : {};

  if (state.saved) {
    return (
      <p
        role="status"
        className="rounded-card bg-selected px-4 py-3 text-[15px]"
      >
        Saved. Commercial use and the labels are worked out again from what you
        confirmed.
      </p>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      {(state.error || Object.keys(errors).length > 0) && (
        <p
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          {state.error ?? "Please check the fields marked below."}
        </p>
      )}
      <label className={label} htmlFor={id("codeLicense")}>
        Code license
        <span className={hint}>
          An SPDX expression (&ldquo;EPL-2.0 OR Apache-2.0&rdquo;), or NONE.
        </span>
        <input
          id={id("codeLicense")}
          name="codeLicense"
          defaultValue={values.codeLicense}
          className={`${field} font-mono`}
          {...invalid("codeLicense")}
        />
        {error("codeLicense")}
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label} htmlFor={id("weightsLicense")}>
          Weights license (AI models)
          <input
            id={id("weightsLicense")}
            name="weightsLicense"
            defaultValue={values.weightsLicense}
            className={`${field} font-mono`}
            {...invalid("weightsLicense")}
          />
          {error("weightsLicense")}
        </label>
        <label className={label} htmlFor={id("weightsSource")}>
          Where the weights license was read
          <input
            id={id("weightsSource")}
            name="weightsSource"
            type="url"
            defaultValue={values.weightsSource}
            className={field}
            {...invalid("weightsSource")}
          />
          {error("weightsSource")}
        </label>
      </div>
      <label className={label} htmlFor={id("assetsLicense")}>
        Assets license (if different)
        <input
          id={id("assetsLicense")}
          name="assetsLicense"
          defaultValue={values.assetsLicense}
          className={`${field} font-mono`}
          {...invalid("assetsLicense")}
        />
        {error("assetsLicense")}
      </label>
      <label className={label} htmlFor={id("closedParts")}>
        Closed parts it needs
        <span className={hint}>One per line: name | note.</span>
        <textarea
          id={id("closedParts")}
          name="closedParts"
          rows={2}
          defaultValue={values.closedParts}
          className={field}
          {...invalid("closedParts")}
        />
        {error("closedParts")}
      </label>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        <label className={label} htmlFor={id("commercialUseOverride")}>
          Commercial use
          <select
            id={id("commercialUseOverride")}
            name="commercialUseOverride"
            defaultValue={values.commercialUseOverride}
            className={field}
            {...invalid("commercialUseOverride")}
          >
            <option value="">From the licenses (automatic)</option>
            <option value="YES">Yes: my reading</option>
            <option value="NO">No: my reading</option>
            <option value="UNKNOWN">Unknown: my reading</option>
          </select>
          {error("commercialUseOverride")}
        </label>
        <label className={label} htmlFor={id("commercialUseNote")}>
          Why (shown with your reading)
          <textarea
            id={id("commercialUseNote")}
            name="commercialUseNote"
            rows={2}
            defaultValue={values.commercialUseNote}
            className={field}
            {...invalid("commercialUseNote")}
          />
          {error("commercialUseNote")}
        </label>
      </div>
      <label className={label} htmlFor={id("difficulty")}>
        Difficulty
        <select
          id={id("difficulty")}
          name="difficulty"
          defaultValue={values.difficulty}
          className={field}
          {...invalid("difficulty")}
        >
          <option value="">Choose…</option>
          {DIFFICULTIES.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
        {error("difficulty")}
      </label>
      <label className={label} htmlFor={id("note")}>
        Note shown on the entry (optional)
        <textarea
          id={id("note")}
          name="note"
          rows={2}
          defaultValue={values.note}
          className={field}
        />
      </label>
      {defaults.conflicts.length > 0 && (
        <label className="flex min-h-11 items-start gap-3 text-[15px]">
          <input
            type="checkbox"
            name="dismissConflicts"
            defaultChecked={values.dismissConflicts}
            className="mt-1 size-5"
          />
          <span>
            The README&apos;s other licenses ({defaults.conflicts.join(", ")})
            are not the code&apos;s (documentation, assets, dependencies):
            remove &ldquo;Conflicting license statements&rdquo;.
          </span>
        </label>
      )}
      <label className="flex min-h-11 items-start gap-3 text-[15px]">
        <input
          type="checkbox"
          name="perPackage"
          defaultChecked={values.perPackage}
          className="mt-1 size-5"
        />
        <span>
          No license at the root, but each package carries its own (a collection
          of packages such as ROS 2): show &ldquo;Licensed per package&rdquo;,
          not &ldquo;No license&rdquo;.
        </span>
      </label>
      <div>
        <button type="submit" disabled={pending} className={primary}>
          {pending
            ? "Saving…"
            : fromRecommendation
              ? "Confirm"
              : "Save the review"}
        </button>
      </div>
    </form>
  );
}
