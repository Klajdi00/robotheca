"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  reportAction,
  type ReportState,
} from "@/app/robots/[slug]/report/actions";
import {
  ANONYMOUS_REASON,
  EXPLANATION_MAX,
  EXPLANATION_MIN,
  REPORT_REASONS,
  type ReportField,
} from "@/lib/reports/reasons";

// The Report form (DSA Art. 16(2)): why, where, who, and good faith. It
// works without JavaScript; the server checks every field again.

const field =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] text-text aria-[invalid=true]:border-warning";
const primary =
  "inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";
const link = "text-link underline underline-offset-4 hover:text-link-hover";

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="text-[14px] font-semibold text-warning">
      {message}
    </p>
  ) : null;
}

export function ReportForm({
  slug,
  robotName,
  pageUrl,
}: {
  slug: string;
  robotName: string;
  pageUrl: string;
}) {
  const [state, action, pending] = useActionState<ReportState, FormData>(
    reportAction.bind(null, slug),
    {},
  );
  const values = state.values;
  const [reason, setReason] = useState(values?.reason ?? "");
  const anonymous = reason === ANONYMOUS_REASON;
  const errors = state.errors ?? {};
  const invalid = (name: ReportField) => (errors[name] ? true : undefined);
  const describedBy = (name: ReportField) =>
    errors[name] ? `${name}-error` : undefined;

  if (state.done) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-3 rounded-card border border-border bg-panel p-5 text-[16px]"
      >
        <h2 className="text-[20px] font-extrabold text-text">
          Thank you: your report was sent
        </h2>
        <p>
          A person will read it and decide what to do.{" "}
          {state.done.receiptSent
            ? "We emailed you a confirmation, and we will email you our decision."
            : "We will email you our decision if you gave us your address."}
        </p>
        <p className="text-[14px] text-muted">Reference: {state.done.id}</p>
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
        aria-invalid={invalid("reason")}
        aria-describedby={describedBy("reason")}
      >
        <legend className="mb-2 text-[17px] font-bold text-text">
          What is wrong?
        </legend>
        {REPORT_REASONS.map((r) => (
          <label
            key={r.value}
            className="flex min-h-11 items-center gap-3 text-[15px]"
          >
            <input
              type="radio"
              name="reason"
              value={r.value}
              defaultChecked={values?.reason === r.value}
              onChange={() => setReason(r.value)}
              className="size-5 shrink-0 accent-accent"
            />
            {r.label}
          </label>
        ))}
        <FieldError id="reason-error" message={errors.reason} />
      </fieldset>

      <div className="flex flex-col gap-2">
        <p className="text-[17px] font-bold text-text">Where?</p>
        <p className="text-[15px] text-text-2">
          This robot&apos;s page:{" "}
          <span className="break-all text-text">{pageUrl}</span>
        </p>
        <label className="flex flex-col gap-1 text-[14px] font-semibold">
          A part, file or section of the page, if the problem is there
          (optional)
          <input
            name="location"
            maxLength={300}
            defaultValue={values?.location}
            placeholder="e.g. the photo, the file hardware/arm.stl, the guide"
            className={field}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-[17px] font-bold text-text">
        Why? Explain what is illegal or against the terms, and why.
        <textarea
          name="explanation"
          rows={6}
          maxLength={EXPLANATION_MAX}
          defaultValue={values?.explanation}
          aria-invalid={invalid("explanation")}
          aria-describedby={describedBy("explanation") ?? "explanation-hint"}
          className={`${field} font-normal`}
        />
        <span
          id="explanation-hint"
          className="text-[14px] font-normal text-muted"
        >
          At least {EXPLANATION_MIN} characters. Links to evidence help.
        </span>
        <FieldError id="explanation-error" message={errors.explanation} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-[14px] font-semibold">
          Your name{anonymous && " (optional for this reason)"}
          <input
            name="name"
            autoComplete="name"
            maxLength={100}
            defaultValue={values?.name}
            aria-invalid={invalid("name")}
            aria-describedby={describedBy("name")}
            className={field}
          />
          <FieldError id="name-error" message={errors.name} />
        </label>
        <label className="flex flex-col gap-1 text-[14px] font-semibold">
          Your email address{anonymous && " (optional for this reason)"}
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
      </div>

      <div className="flex flex-col gap-1">
        <label className="flex min-h-11 items-start gap-3 text-[15px]">
          <input
            type="checkbox"
            name="goodFaith"
            defaultChecked={values?.goodFaith}
            aria-invalid={invalid("goodFaith")}
            aria-describedby={describedBy("goodFaith")}
            className="mt-0.5 size-5 shrink-0 accent-accent"
          />
          I believe, in good faith, that the information and claims in this
          report are accurate and complete.
        </label>
        <FieldError id="goodFaith-error" message={errors.goodFaith} />
      </div>

      <p className="text-[14px] text-text-2">
        We use your name and email address only to handle this report and to
        tell you our decision. We do not show them to the creator unless the law
        requires it. See{" "}
        <Link href="/privacy#reports" className={link}>
          Privacy
        </Link>
        .
      </p>

      <div>
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Sending…" : "Send the report"}
        </button>
      </div>
    </form>
  );
}
