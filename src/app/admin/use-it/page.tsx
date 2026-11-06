import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { External, inlineLink } from "@/components/robots/page-ui";
import { db } from "@/lib/db";
import { getUser, isAdmin } from "@/lib/session";
import { sourceHref } from "@/lib/software/use-it";
import { pendingUseIt } from "@/lib/software/use-it-save";
import {
  approveShownUseItAction,
  approveUseItAction,
  removeUseItAction,
} from "../software/use-it-actions";

// The install commands waiting for the owner (layouts step 4; the owner's
// decision 6 of 2026-11-04: "your check on /admin, approve/reject, 20 at a
// time"). Each passed the guard (word for word in the creator's file at its
// commit) and was read by the review agent; none shows on a page before it
// is approved here. Admins only.

export const metadata: Metadata = {
  title: "Install commands to check",
  robots: { index: false },
};

const PER_PAGE = 20;
const pre =
  "relative mt-1 overflow-x-auto rounded-card border border-border bg-panel-2 p-3 font-mono text-[13px] leading-relaxed whitespace-pre";
const button =
  "inline-flex min-h-11 items-center rounded-button px-4 text-[15px] font-bold";

export default async function UseItQueuePage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const { total, blocks } = await pendingUseIt(db, PER_PAGE);

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(28px,3.2vw,40px)] leading-tight font-extrabold">
          Install commands to check
        </h1>
        <p className="max-w-[760px] text-[16px] text-text-2">
          {total === 0
            ? "Nothing is waiting for you."
            : `${total} ${total === 1 ? "block waits" : "blocks wait"} for you; here are the first ${blocks.length}.`}{" "}
          Each is the creator&apos;s own code, word for word in the file linked
          below it, at that commit. Approve it to show it in the entry&apos;s
          &ldquo;Use it&rdquo; section; reject it to take it off the entry.
        </p>

        {blocks.length > 0 && (
          <form action={approveShownUseItAction}>
            {blocks.map((b) => (
              <input
                key={`${b.softwareId}:${b.block.id}`}
                type="hidden"
                name="block"
                value={`${b.softwareId}:${b.block.id}:${b.slug}`}
              />
            ))}
            <button
              type="submit"
              className={`${button} bg-accent text-white hover:brightness-110`}
            >
              Approve these {blocks.length}
            </button>
          </form>
        )}

        <ol className="flex max-w-[860px] flex-col gap-6">
          {blocks.map((b) => (
            <li
              key={`${b.softwareId}:${b.block.id}`}
              className="min-w-0 border-t border-border pt-4"
            >
              <p className="text-[14px] text-text-2">
                <Link
                  href={`/admin/software/${b.slug}/use-it`}
                  className={inlineLink}
                >
                  {b.name}
                </Link>
              </p>
              <h2 className="mt-1 text-[18px] font-bold">{b.block.label}</h2>
              {b.block.note && (
                <p className="mt-1 rounded-card bg-warning-bg px-3 py-2 text-[15px] font-semibold text-warning">
                  Left for you: {b.block.note}
                </p>
              )}
              <pre tabIndex={0} className={pre}>
                <code>{b.block.code}</code>
              </pre>
              <p className="mt-1 text-[13px] break-all text-muted">
                <External
                  href={sourceHref(b.block.source)}
                  className={inlineLink}
                >
                  {b.block.source.repo}/{b.block.source.path} at{" "}
                  {b.block.source.commit.slice(0, 7)}, lines{" "}
                  {b.block.source.lines.join("–")}
                </External>{" "}
                · saved by {b.block.checkedBy}
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                <form
                  action={approveUseItAction.bind(
                    null,
                    b.softwareId,
                    b.slug,
                    b.block.id,
                  )}
                >
                  <button
                    type="submit"
                    aria-label={`Approve "${b.block.label}" for ${b.name}`}
                    className={`${button} border border-border-strong hover:bg-panel-2`}
                  >
                    Approve
                  </button>
                </form>
                <form
                  action={removeUseItAction.bind(
                    null,
                    b.softwareId,
                    b.slug,
                    b.block.id,
                  )}
                >
                  <button
                    type="submit"
                    aria-label={`Reject "${b.block.label}" for ${b.name}`}
                    className={`${button} text-warning hover:underline`}
                  >
                    Reject
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </div>
  );
}
