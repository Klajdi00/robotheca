"use client";

import { useActionState } from "react";
import {
  addUseItAction,
  type UseItState,
} from "@/app/admin/software/use-it-actions";

// Adds one "Use it" block (layouts step 4). The server saves it only when
// the code is word for word in the file named, and says why otherwise.

const field =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] text-text aria-[invalid=true]:border-warning";
const label = "flex flex-col gap-1.5 text-[15px] font-bold";
const hint = "text-[13px] font-normal text-muted";
const primary =
  "inline-flex h-11 items-center self-start rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";

export function UseItForm({
  softwareId,
  slug,
}: {
  softwareId: string;
  slug: string;
}) {
  const [state, action, pending] = useActionState<UseItState, FormData>(
    addUseItAction.bind(null, softwareId, slug),
    {},
  );
  const values = state.values ?? { label: "", code: "", sourceUrl: "" };
  const invalid = state.error
    ? { "aria-invalid": true, "aria-describedby": "use-it-error" }
    : {};
  return (
    // A key per result, so the fields empty after a save.
    <form
      key={state.saved ?? "form"}
      action={action}
      method="post"
      className="flex max-w-[760px] flex-col gap-4"
    >
      <label className={label}>
        Label
        <span className={hint}>
          The creator&apos;s own heading for it, such as &ldquo;From
          PyPI&rdquo;.
        </span>
        <input
          name="label"
          required
          maxLength={80}
          defaultValue={values.label}
          className={field}
        />
      </label>
      <label className={label}>
        The code, copied from the file
        <textarea
          name="code"
          required
          rows={5}
          defaultValue={values.code}
          className={`${field} font-mono text-[14px]`}
          {...invalid}
        />
      </label>
      <label className={label}>
        The file on GitHub, at a full commit
        <span className={hint}>
          https://github.com/owner/repo/blob/&lt;40-character commit&gt;/path
        </span>
        <input
          name="sourceUrl"
          type="url"
          required
          defaultValue={values.sourceUrl}
          className={field}
          {...invalid}
        />
      </label>
      {state.error && (
        <p
          id="use-it-error"
          role="alert"
          className="text-[15px] font-semibold text-warning"
        >
          {state.error}
        </p>
      )}
      {state.saved && (
        <p role="status" className="text-[15px] font-semibold text-success">
          {state.saved}
        </p>
      )}
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Checking the file…" : "Add the block"}
      </button>
    </form>
  );
}
