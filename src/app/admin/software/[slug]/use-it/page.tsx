import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UseItForm } from "@/components/admin/use-it-form";
import { Container } from "@/components/layout/section";
import { External, inlineLink } from "@/components/robots/page-ui";
import { db } from "@/lib/db";
import { getUser, isAdmin } from "@/lib/session";
import { readUseIt, sourceHref } from "@/lib/software/use-it";
import { approveUseItAction, removeUseItAction } from "../../use-it-actions";

// One entry's "Use it" blocks (layouts step 4, docs/LAYOUTS_PLAN.md): the
// creator's own commands, each saved only when it is word for word in the
// file named, at its commit. Admins only.

export const metadata: Metadata = {
  title: "Use it: the creator's commands",
  robots: { index: false },
};

const pre =
  "relative mt-1 overflow-x-auto rounded-card border border-border bg-panel-2 p-3 font-mono text-[13px] leading-relaxed whitespace-pre";

export default async function UseItAdminPage({
  params,
}: PageProps<"/admin/software/[slug]/use-it">) {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const { slug } = await params;
  const entry = await db.software.findUnique({
    where: { slug },
    select: { id: true, slug: true, name: true, status: true, useIt: true },
  });
  if (!entry) notFound();
  const blocks = readUseIt(entry.useIt);

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <p className="text-[14px]">
          <Link
            href="/admin/software"
            className="inline-flex min-h-11 items-center text-text-2 hover:text-text"
          >
            Software catalogue
          </Link>
        </p>
        <h1 className="text-[clamp(28px,3.2vw,40px)] leading-tight font-extrabold">
          {entry.name}: Use it
        </h1>
        <p className="max-w-[760px] text-[16px] text-text-2">
          The creator&apos;s own install commands or loading snippets, shown in
          the page&apos;s &ldquo;Use it&rdquo; section. A block is saved only
          when its code is word for word in the file named, at a full commit.
          {entry.status === "PUBLISHED" && (
            <>
              {" "}
              <Link href={`/software/${entry.slug}`} className={inlineLink}>
                The page
              </Link>{" "}
              shows a change within 5 minutes.
            </>
          )}
        </p>

        <section aria-labelledby="blocks-title" className="flex flex-col gap-4">
          <h2 id="blocks-title" className="text-[22px] font-extrabold">
            {blocks.length === 0 ? "No block yet" : `Blocks (${blocks.length})`}
          </h2>
          {blocks.length > 0 && (
            <ol className="flex max-w-[820px] flex-col gap-5">
              {blocks.map((block) => (
                <li
                  key={block.id}
                  className="min-w-0 border-t border-border pt-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-4">
                    <h3 className="text-[17px] font-bold">
                      {block.label}{" "}
                      <span className="text-[14px] font-semibold text-muted">
                        {block.status === "approved"
                          ? "· shown on the page"
                          : "· waiting for your approval"}
                        {block.show === "link" &&
                          " · as a link to the creator's steps"}
                      </span>
                    </h3>
                    {block.status === "pending" && (
                      <form
                        action={approveUseItAction.bind(
                          null,
                          entry.id,
                          entry.slug,
                          block.id,
                        )}
                      >
                        <button
                          type="submit"
                          className="inline-flex min-h-11 items-center text-[15px] font-semibold text-link hover:underline"
                        >
                          Approve
                        </button>
                      </form>
                    )}
                    <form
                      action={removeUseItAction.bind(
                        null,
                        entry.id,
                        entry.slug,
                        block.id,
                      )}
                    >
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center text-[15px] font-semibold text-warning hover:underline"
                      >
                        Remove
                      </button>
                    </form>
                  </div>
                  {block.note && block.status === "pending" && (
                    <p className="mt-1 rounded-card bg-warning-bg px-3 py-2 text-[15px] font-semibold text-warning">
                      Left for you: {block.note}
                    </p>
                  )}
                  <pre tabIndex={0} className={pre}>
                    <code>{block.code}</code>
                  </pre>
                  <p className="mt-1 text-[13px] break-all text-muted">
                    <External
                      href={sourceHref(block.source)}
                      className={inlineLink}
                    >
                      {block.source.repo}/{block.source.path} at{" "}
                      {block.source.commit.slice(0, 7)}, lines{" "}
                      {block.source.lines.join("–")}
                    </External>
                    {block.checkedAt &&
                      ` · checked ${block.checkedAt.slice(0, 10)}`}
                    {block.approvedAt &&
                      ` · approved ${block.approvedAt.slice(0, 10)}`}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="add-title" className="flex flex-col gap-4">
          <h2 id="add-title" className="text-[22px] font-extrabold">
            Add a block
          </h2>
          <UseItForm softwareId={entry.id} slug={entry.slug} />
        </section>
      </Container>
    </div>
  );
}
