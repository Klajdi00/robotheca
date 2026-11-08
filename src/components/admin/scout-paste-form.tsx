"use client";

import { useActionState } from "react";
import { type PasteState, pasteLinksAction } from "@/app/admin/scout/actions";
import { SET_ASIDE_NOTE } from "@/lib/scout/paste-links";

// The owner's paste box on /admin/scout (track B): several links at once;
// GitHub repositories go to the survey queue, x.com and twitter.com links
// are set aside with a note and never opened.

const KNOWN: Record<string, string> = {
  on_robotheca: "already on Robotheca",
  in_queue: "already in the survey queue",
  turned_down: "turned down before",
  imported: "already imported or suggested",
};

const primary =
  "inline-flex h-11 items-center self-start rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";

export function ScoutPasteForm() {
  const [state, action, pending] = useActionState<PasteState, FormData>(
    pasteLinksAction,
    {},
  );
  const o = state.outcome;
  return (
    <div className="flex max-w-[820px] flex-col gap-4">
      {/* React renders method="POST" for an action function itself. */}
      <form action={action} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5 text-[15px] font-bold">
          Links to read
          <span className="text-[13px] font-normal text-muted">
            Several at once, one per line or among other words. GitHub
            repositories are read like scout finds; x.com and twitter.com links
            are never opened.
          </span>
          <textarea
            name="links"
            rows={6}
            required
            className="min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 font-mono text-[14px] text-text"
          />
        </label>
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Reading the links…" : "Add to the survey queue"}
        </button>
      </form>
      <div role="status" className="flex flex-col gap-3 text-[15px]">
        {state.error && <p className="text-warning">{state.error}</p>}
        {o && (
          <>
            <p>
              {o.added.length === 0
                ? "Nothing new added."
                : `${o.added.length} added to the survey queue (${o.survey}); the worker reads their files in the next minutes.`}
              {o.tooMany > 0 &&
                ` ${o.tooMany} links past the first 50 were left out: paste them again.`}
            </p>
            {o.added.length > 0 && (
              <ul className="flex list-disc flex-col gap-1 pl-6">
                {o.added.map((u) => (
                  <li
                    key={u}
                    className="font-mono text-[13px] [overflow-wrap:anywhere]"
                  >
                    {u.replace("https://", "")}
                  </li>
                ))}
              </ul>
            )}
            {o.known.length > 0 && (
              <>
                <h3 className="text-[16px] font-bold">Already known</h3>
                <ul className="flex list-disc flex-col gap-1 pl-6">
                  {o.known.map((k) => (
                    <li key={k.url} className="[overflow-wrap:anywhere]">
                      <span className="font-mono text-[13px]">
                        {k.url.replace("https://", "")}
                      </span>
                      : {KNOWN[k.why]}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {o.setAside.length > 0 && (
              <>
                <h3 className="text-[16px] font-bold">Set aside, not opened</h3>
                <ul className="flex list-disc flex-col gap-2 pl-6">
                  {o.setAside.map((s) => (
                    <li key={s.link} className="[overflow-wrap:anywhere]">
                      <span className="font-mono text-[13px]">{s.link}</span>
                      <br />
                      <span className="text-text-2">
                        {SET_ASIDE_NOTE[s.reason]}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
