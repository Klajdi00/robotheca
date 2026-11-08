import {
  AdminEditForm,
  AdminOrderLinksForm,
} from "@/components/robots/admin-edit-form";
import { readOrderLinks } from "@/lib/robots/order-links";
import { adminEditable, type RelatedRepo } from "@/lib/robots/admin-edit";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { GitHubSignIn } from "@/components/auth/github-sign-in";
import {
  ClaimForm,
  EditForm,
  RemoveForm,
} from "@/components/import/manage-forms";
import {
  BadgeSection,
  VisitsSection,
} from "@/components/creators/creator-sections";
import { Container } from "@/components/layout/section";
import { robotWeeklyViews } from "@/lib/creators/visits-data";
import { db } from "@/lib/db";
import { publicRobots } from "@/lib/robots/visibility";
import { actorOf, importDeps } from "@/lib/import/deps";
import { isCreator } from "@/lib/import/service";
import { getUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Manage a robot",
  robots: { index: false },
};

export default async function ManagePage({
  params,
  searchParams,
}: PageProps<"/robots/[slug]/manage">) {
  const { slug } = await params;
  const query = await searchParams;
  // Claiming a robot checks its GitHub repository: listings have none.
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug, sourcePlatform: "GITHUB" }),
    select: {
      slug: true,
      name: true,
      summary: true,
      category: true,
      difficulty: true,
      relatedRepos: true,
      orderLinks: true,
      origin: true,
      suggestedById: true,
      sourceRepo: true,
      ownerId: true,
    },
  });
  if (!robot) notFound();
  const user = await getUser();
  const repo = robot.sourceRepo.replace("https://", "");

  if (!user) {
    return (
      <div className="flex-1 bg-bg text-text">
        <Container className="flex flex-col items-start gap-5 py-10 sm:py-14">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Manage {robot.name}
          </h1>
          <p className="max-w-[60ch] text-[17px] text-text-2">
            The creator of {repo} can claim, edit or remove this robot. Sign in
            with GitHub so Robotheca can check that the repository is yours.
          </p>
          <GitHubSignIn
            next={`/robots/${slug}/manage`}
            label="Sign in with GitHub"
          />
        </Container>
      </div>
    );
  }

  const actor = actorOf(user);
  const owner = robot.ownerId === user.id;
  const creator =
    owner || (await isCreator(importDeps(), actor, robot.sourceRepo));
  if (!creator && !actor.admin) {
    return (
      <div className="flex-1 bg-bg text-text">
        <Container className="flex flex-col items-start gap-4 py-10 sm:py-14">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Manage {robot.name}
          </h1>
          <p className="max-w-[62ch] text-[17px] leading-relaxed text-text-2">
            Only the creator of {repo} can manage this robot: the owner of the
            repository, or a public member of the organisation that owns it. You
            are signed in as {user.login ? `@${user.login}` : user.name}
            {!user.login &&
              " (no GitHub account linked: link it on your account page)"}
            .
          </p>
          <p className="max-w-[62ch] text-[15px] text-muted">
            If you belong to that organisation, make your membership public on
            GitHub, then come back.
          </p>
          <Link
            href={`/robots/${slug}`}
            className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-link-hover"
          >
            Back to {robot.name}
          </Link>
        </Container>
      </div>
    );
  }
  if (!creator && actor.admin) {
    // Admins remove (for example after a takedown request), and correct
    // the robots Robotheca suggested while their creator has not claimed
    // them.
    return (
      <div className="flex-1 bg-bg text-text">
        <Container className="flex flex-col items-start gap-5 py-10 sm:py-14">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Manage {robot.name} (editor)
          </h1>
          {query.saved && (
            <p role="status" className="rounded-card bg-selected px-4 py-3">
              Saved. The robot page shows the change.
            </p>
          )}
          {typeof query.error === "string" && (
            <p
              role="alert"
              className="rounded-card bg-warning-bg px-4 py-3 text-warning"
            >
              Not saved: {query.error}
            </p>
          )}
          {adminEditable(robot) && (
            <AdminEditForm
              slug={slug}
              robot={{
                ...robot,
                relatedRepos:
                  (robot.relatedRepos as RelatedRepo[] | null) ?? [],
              }}
            />
          )}
          {/* "Order this board" (beta step 6): any robot, after checking
              the project's author on PCBWay or Elecrow is its creator. */}
          <AdminOrderLinksForm
            slug={slug}
            links={readOrderLinks(robot.orderLinks)}
          />
          <RemoveForm slug={slug} name={robot.name} />
        </Container>
      </div>
    );
  }
  if (!owner && !creator) redirect(`/robots/${slug}`);
  // Track A, item 4: the page's views per week, for its creator.
  const weeks = await robotWeeklyViews(db, robot.slug);

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Manage {robot.name}
        </h1>
        <p className="max-w-[62ch] text-[17px] leading-relaxed text-text-2">
          You created {repo}.{" "}
          {owner
            ? "This robot is yours on Robotheca."
            : "Someone else added this robot. Claim it to be shown as its owner and to edit it."}
        </p>
        {!owner && (
          <section className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5">
            <h2 className="text-[19px] font-extrabold">Claim it</h2>
            <ClaimForm slug={slug} />
          </section>
        )}
        <section className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5">
          <h2 className="text-[19px] font-extrabold">Edit it</h2>
          <p className="text-[15px] text-text-2">
            Robotheca reads the repository again at its latest commit, and you
            review the robot card before publishing the update.
          </p>
          <EditForm slug={slug} />
        </section>
        <VisitsSection weeks={weeks} />
        <BadgeSection slug={robot.slug} />
        <section className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5">
          <h2 className="text-[19px] font-extrabold">Remove it</h2>
          <RemoveForm slug={slug} name={robot.name} />
        </section>
      </Container>
    </div>
  );
}
