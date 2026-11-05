"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  type CorrectionState,
  correctionAction,
} from "@/app/robots/[slug]/outdated/actions";
import {
  CORRECTION_AREAS,
  type CorrectionField,
  TEXT_MAX,
  TEXT_MIN,
} from "@/lib/corrections/correction";

// The "Report outdated info" form (item 22.16b): what, where, and an email
// only to answer. It works without JavaScript; the server checks every
// field again.

const field =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] text-text aria-[invalid=true]:border-warning";
const primary =
  "inline-flex h-11 items-center self-start rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";
const link = "text-link underline underline-offset-4 hover:text-link-hover";

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="text-[14px] font-semibold text-warning">
      {message}
    </p>
  ) : null;
}

export function CorrectionForm({
  slug,
  robotName,
}: {
  slug: string;
  robotName: string;
}) {
  const [state, action, pending] = useActionState<CorrectionState, FormData>(
    correctionAction.bind(null, slug),
    {},
  );
  const values = state.values;
  const errors = state.errors ?? {};
  const invalid = (name: CorrectionField) => (errors[name] ? true : undefined);
  const describedBy = (name: CorrectionField) =>
    errors[name] ? `${name}-error` : undefined;

  if (state.done) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-3 rounded-card border border-border bg-panel p-5 text-[16px]"
      >
        <h2 className="text-[20px] font-extrabold text-text">
          Thank you: it was sent
        </h2>
        <p>A person will read it and check the page.</p>
        <Link href={`/robots/${slug}`} className={link}>
          Back to {robotName}
        </Link>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      {(state.error || Object.keys(errors).length > 0) && (
        <p
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          {state.error ?? "Please check the fields marked below."}
        </p>
      )}

      <fieldset
        className="flex flex-col gap-2"
        aria-invalid={invalid("area")}
        aria-describedby={describedBy("area")}
      >
        <legend className="mb-2 text-[17px] font-bold text-text">
          What is out of date?
        </legend>
        {CORRECTION_AREAS.map((a) => (
          <label
            key={a.value}
            className="flex min-h-11 items-center gap-3 text-[15px]"
          >
            <input
              type="radio"
              name="area"
              value={a.value}
              defaultChecked={values?.area === a.value}
              className="size-5 shrink-0 accent-accent"
            />
            {a.label}
          </label>
        ))}
        <FieldError id="area-error" message={errors.area} />
      </fieldset>

      <label className="flex flex-col gap-1 text-[17px] font-bold text-text">
        What has changed?
        <textarea
          name="text"
          rows={5}
          maxLength={TEXT_MAX}
          defaultValue={values?.text}
          aria-invalid={invalid("text")}
          aria-describedby={describedBy("text") ?? "text-hint"}
          className={`${field} font-normal`}
        />
        <span id="text-hint" className="text-[14px] font-normal text-muted">
          {TEXT_MIN} to {TEXT_MAX} characters. A link to where you saw it helps.
        </span>
        <FieldError id="text-error" message={errors.text} />
      </label>

      <label className="flex flex-col gap-1 text-[14px] font-semibold sm:max-w-[50%]">
        Your email address, if you want an answer (optional)
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          defaultValue={values?.email}
          aria-invalid={invalid("email")}
          aria-describedby={describedBy("email")}
          className={field}
        />
        <FieldError id="email-error" message={errors.email} />
      </label>

      <p className="text-[14px] text-muted">
        What we keep, and for how long:{" "}
        <Link href="/privacy#outdated" className={link}>
          privacy
        </Link>
        .
      </p>

      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
