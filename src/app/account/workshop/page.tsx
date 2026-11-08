import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/layout/section";
import { getOwnedParts } from "@/lib/data/parts";
import { getBudget } from "@/lib/data/workshop";
import { getSession } from "@/lib/session";
import { workshopShown } from "@/lib/workshop";
import { WorkshopForm } from "./workshop-form";

// My workshop (track C, docs/ACCOUNTS_PLAN.md b): one page for a signed-in
// person's budget, tools and parts. Private; hidden until the owner
// approves its /privacy line (src/lib/workshop.ts).

export const metadata: Metadata = {
  title: "My workshop",
  robots: { index: false },
};

export default async function WorkshopPage() {
  if (!workshopShown()) notFound();
  const session = await getSession();
  if (!session) redirect("/login?next=/account/workshop");
  const [budget, owned] = await Promise.all([
    getBudget(session.user.id),
    getOwnedParts(session.user.id),
  ]);
  const parts = owned?.parts ?? [];

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <Container className="flex max-w-[760px] flex-col gap-8 py-10">
        <div>
          <Link
            href="/account"
            className="inline-flex min-h-11 items-center text-[14px] text-muted-dark underline-offset-4 hover:underline"
          >
            ← Your account
          </Link>
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            My workshop
          </h1>
          <p className="mt-2 max-w-[62ch] text-[17px] text-muted-dark">
            What you have to build with. &ldquo;What can I build?&rdquo; uses it
            to show first the robots you can build with your tools and within
            your budget. Only you see it.
          </p>
        </div>

        <WorkshopForm
          budget={budget}
          tools={owned?.tools ?? []}
          defaultCurrency="EUR"
        />

        <section
          aria-labelledby="workshop-parts"
          className="flex flex-col gap-3 border-t-2 border-text-dark pt-3"
        >
          <h2 id="workshop-parts" className="text-[22px] font-extrabold">
            Your parts
          </h2>
          {parts.length === 0 ? (
            <p className="text-[15px] text-muted-dark">No parts listed yet.</p>
          ) : (
            <ul className="flex flex-col">
              {parts.map((p) => (
                <li
                  key={p.key}
                  className="flex min-h-11 items-center justify-between gap-3 border-b border-border-light text-[15px]"
                >
                  <span className="min-w-0 break-words">{p.label}</span>
                  <span className="text-muted-dark tabular-nums">
                    ×{p.quantity}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div>
            <Link
              href="/parts"
              className="inline-flex h-11 items-center rounded-button border border-border-strong px-4 font-semibold hover:bg-panel-2"
            >
              {parts.length === 0 ? "List your parts" : "Edit your parts"}
            </Link>
          </div>
        </section>
      </Container>
    </div>
  );
}
