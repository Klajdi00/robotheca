"use client";

import { useActionState } from "react";
import {
  addMentionAction,
  type MentionFormState,
} from "@/app/admin/mentions/actions";
import { MAX_QUOTE } from "@/lib/mentions";

// Adds one mention (item 4b). A quote shows on /press only with the day
// the owner recorded the yes; a person's quote never before they agreed.

const field =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] text-text aria-[invalid=true]:border-warning";
const label = "flex flex-col gap-1.5 text-[15px] font-bold";
const hint = "text-[13px] font-normal text-muted";
const primary =
  "inline-flex h-11 items-center self-start rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";

export function MentionForm() {
  const [state, action, pending] = useActionState<MentionFormState, FormData>(
    addMentionAction,
    {},
  );
  const errors = state.errors ?? {};
  const invalid = (name: keyof NonNullable<MentionFormState["errors"]>) =>
    errors[name]
      ? { "aria-invalid": true, "aria-describedby": `mention-${name}-error` }
      : {};
  const error = (name: keyof NonNullable<MentionFormState["errors"]>) =>
    errors[name] && (
      <span
        id={`mention-${name}-error`}
        className="text-[13px] font-normal text-warning"
      >
        {errors[name]}
      </span>
    );
  return (
    <form
      key={state.saved ?? "form"}
      action={action}
      method="post"
      className="flex max-w-[760px] flex-col gap-4"
    >
      <label className={label}>
        Day it was published
        <input
          name="date"
          type="date"
          required
          className={field}
          {...invalid("date")}
        />
        {error("date")}
      </label>
      <label className={label}>
        The outlet or the person
        <span className={hint}>As text: no logo is shown.</span>
        <input name="name" required className={field} {...invalid("name")} />
        {error("name")}
      </label>
      <label className="flex min-h-11 items-center gap-2 text-[15px]">
        <input name="person" type="checkbox" className="size-5" />A person (not
        an outlet)
      </label>
      <label className={label}>
        Its own title
        <input name="title" required className={field} {...invalid("title")} />
        {error("title")}
      </label>
      <label className={label}>
        Address
        <input
          name="url"
          type="url"
          required
          className={field}
          {...invalid("url")}
        />
        {error("url")}
      </label>
      <label className={label}>
        Language, when not English
        <input name="language" className={field} placeholder="French" />
      </label>
      <label className={label}>
        One short quote, in its own words (optional)
        <span className={hint}>
          {MAX_QUOTE} characters at most. Shown only with the day of the yes
          below.
        </span>
        <textarea
          name="quote"
          rows={3}
          className={field}
          {...invalid("quote")}
        />
        {error("quote")}
      </label>
      <label className={label}>
        Day they said yes to showing the quote
        <span className={hint}>
          Leave empty until you have asked and they agreed.
        </span>
        <input
          name="quoteAllowedOn"
          type="date"
          className={field}
          {...invalid("quoteAllowedOn")}
        />
        {error("quoteAllowedOn")}
      </label>
      {state.error && (
        <p role="alert" className="text-[15px] text-warning">
          {state.error}
        </p>
      )}
      {state.saved && (
        <p role="status" className="text-[15px] text-success">
          {state.saved}
        </p>
      )}
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Saving…" : "Add the mention"}
      </button>
    </form>
  );
}
