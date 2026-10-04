"use client";

import { useActionState } from "react";
import {
  claimAction,
  editAction,
  type ManageState,
  removeAction,
} from "@/app/robots/[slug]/manage/actions";

const primary =
  "inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";
const secondary =
  "inline-flex h-11 items-center rounded-button border border-border-strong px-4 font-semibold hover:bg-panel-2 disabled:opacity-60";

function Alert({ state }: { state: ManageState }) {
  return state.error ? (
    <p
      role="alert"
      className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
    >
      {state.error}
    </p>
  ) : null;
}

export function ClaimForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<ManageState>(
    claimAction.bind(null, slug),
    {},
  );
  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <Alert state={state} />
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Checking on GitHub…" : "This is my robot"}
      </button>
    </form>
  );
}

export function EditForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<ManageState>(
    editAction.bind(null, slug),
    {},
  );
  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <Alert state={state} />
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Reading the latest commit…" : "Edit the robot card"}
      </button>
    </form>
  );
}

export function RemoveForm({ slug, name }: { slug: string; name: string }) {
  const [state, action, pending] = useActionState<ManageState, FormData>(
    removeAction.bind(null, slug),
    {},
  );
  return (
    <form action={action} className="flex flex-col items-start gap-3">
      <Alert state={state} />
      <label className="flex min-h-11 items-start gap-3 text-[15px]">
        <input
          type="checkbox"
          name="confirm"
          value="yes"
          required
          className="mt-1 size-5 flex-none accent-accent"
        />
        <span>
          Remove {name} from Robotheca. Its page, parts list and 3D preview are
          deleted; your repository is not touched.
        </span>
      </label>
      <button type="submit" disabled={pending} className={secondary}>
        {pending ? "Removing…" : "Remove from Robotheca"}
      </button>
    </form>
  );
}
