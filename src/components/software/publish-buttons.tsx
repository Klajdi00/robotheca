"use client";

import { useActionState } from "react";
import {
  publishAction,
  type PublishState,
  unpublishAction,
} from "@/app/admin/software/actions";

// Publish or unpublish one catalogue entry on /admin/software. Publishing
// is refused, with the reasons, while the entry is not ready.

const primary =
  "inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";
const secondary =
  "inline-flex h-11 items-center rounded-button border border-border-strong px-5 font-bold text-text hover:bg-panel-2 disabled:opacity-60";

export function PublishButtons({
  slug,
  published,
  ready,
}: {
  slug: string;
  published: boolean;
  /** No blocker: publishing would go through. */
  ready: boolean;
}) {
  const [publishState, publish, publishing] = useActionState<
    PublishState,
    FormData
  >(publishAction.bind(null, slug), {});
  const [unpublishState, unpublish, unpublishing] = useActionState<
    PublishState,
    FormData
  >(unpublishAction.bind(null, slug), {});
  const state = published ? unpublishState : publishState;

  return (
    <div className="flex flex-col gap-2">
      {published ? (
        <form action={unpublish}>
          <button type="submit" disabled={unpublishing} className={secondary}>
            {unpublishing ? "Unpublishing…" : "Unpublish"}
          </button>
        </form>
      ) : (
        <form action={publish}>
          <button
            type="submit"
            disabled={publishing || !ready}
            className={primary}
          >
            {publishing ? "Publishing…" : "Publish"}
          </button>
        </form>
      )}
      {state.error && (
        <p role="alert" className="text-[14px] font-semibold text-warning">
          {state.error}
        </p>
      )}
      {state.blockers && state.blockers.length > 0 && (
        <p role="alert" className="text-[14px] font-semibold text-warning">
          Not yet: {state.blockers.join("; ")}.
        </p>
      )}
    </div>
  );
}
