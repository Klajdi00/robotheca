"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import type { ReviewState } from "@/app/admin/guides/actions";
import { cx } from "@/lib/cx";

// Publish or reject a step-by-step guide, saying plainly what happened
// (the owner, 2026-10-31: a first Publish click changed nothing and said
// nothing). While the click is on its way the button says so; then the
// page shows "Published", "Rejected" or the exact reason it did not work,
// including a click that never reached the server (a page left open across
// a deploy, a lost connection): reload and try again.

type Action = (state: ReviewState, form: FormData) => Promise<ReviewState>;

const IDLE: ReviewState = { status: "idle", message: "" };
const UNREACHED: ReviewState = {
  status: "error",
  message:
    "Nothing changed: the server did not answer this click (the page may be older than the site's last update, or the connection dropped). Reload the page, then try again.",
};

/** The action, with a thrown error turned into a message (nothing is silent). */
function safe(action: Action): Action {
  return async (state, form) => {
    try {
      return await action(state, form);
    } catch {
      return UNREACHED;
    }
  };
}

const button =
  "inline-flex h-11 items-center rounded-button px-4 text-[15px] font-bold disabled:cursor-not-allowed disabled:opacity-50";

function Outcome({ state }: { state: ReviewState }) {
  if (state.status === "idle") return null;
  const ok = state.status !== "error";
  return (
    <p
      role={ok ? "status" : "alert"}
      className={cx(
        "rounded-card px-4 py-3 text-[15px] font-semibold",
        ok ? "bg-success-bg text-success" : "bg-warning-bg text-warning",
      )}
    >
      {state.message}
    </p>
  );
}

export function GuideReviewForms({
  id,
  blocking,
  publish,
  reject,
}: {
  id: string;
  blocking: number;
  publish: Action;
  reject: Action;
}) {
  const router = useRouter();
  const [published, publishAction, publishing] = useActionState(
    safe(publish),
    IDLE,
  );
  const [rejected, rejectAction, rejecting] = useActionState(
    safe(reject),
    IDLE,
  );
  const done =
    published.status === "published" || rejected.status === "rejected";

  // The page's status line and the guides list follow the decision.
  useEffect(() => {
    if (done) router.refresh();
  }, [done, router]);

  return (
    <div className="flex flex-col gap-4 rounded-panel border border-border-strong bg-panel p-5">
      <Outcome state={published} />
      <Outcome state={rejected} />
      {!done && (
        <>
          <form action={publishAction}>
            <input type="hidden" name="id" value={id} />
            <button
              type="submit"
              disabled={blocking > 0 || publishing || rejecting}
              className={`${button} bg-accent text-white hover:bg-[#1a5cc8]`}
            >
              {publishing ? "Publishing…" : "Publish on the robot page"}
            </button>
            {blocking > 0 && (
              <p className="mt-2 text-[14px] text-warning">
                It can be published once the problems below are fixed (write it
                again with npm run guides:write).
              </p>
            )}
          </form>
          <form action={rejectAction} className="flex flex-col gap-2">
            <input type="hidden" name="id" value={id} />
            <label htmlFor="reason" className="text-[15px] font-semibold">
              Or reject it, saying why
            </label>
            <textarea
              id="reason"
              name="reason"
              rows={2}
              maxLength={500}
              className="w-full max-w-[640px] rounded-card border border-border-strong bg-bg p-2 text-[15px]"
            />
            <div>
              <button
                type="submit"
                disabled={publishing || rejecting}
                className={`${button} border border-border-strong hover:bg-panel-2`}
              >
                {rejecting ? "Rejecting…" : "Reject"}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
