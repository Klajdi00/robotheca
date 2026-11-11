import type { PrismaClient } from "@/generated/prisma/client";
import { interestsOf } from "@/lib/build-interest/store";

// "Download my data" (GDPR access and portability): everything Robotheca
// stores about a person, as JSON. OAuth tokens are left out: Robotheca never
// uses them, and they are secrets, not information about the person.

export async function accountData(db: PrismaClient, userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      accounts: {
        select: { providerId: true, accountId: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      },
      sessions: {
        select: {
          createdAt: true,
          updatedAt: true,
          expiresAt: true,
          ipAddress: true,
          userAgent: true,
        },
        orderBy: { createdAt: "asc" },
      },
      robots: { select: { slug: true, name: true, sourceRepo: true } },
      suggestedRobots: {
        select: { slug: true, name: true, sourceRepo: true },
      },
      favourites: {
        select: {
          robot: { select: { slug: true } },
          software: { select: { slug: true, kind: true } },
          createdAt: true,
        },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      },
      builds: {
        select: {
          robot: { select: { slug: true } },
          completedSteps: true,
          startedAt: true,
        },
      },
      ownedParts: { select: { parts: true, tools: true, updatedAt: true } },
      // My workshop's budget (track C, docs/ACCOUNTS_PLAN.md b).
      workshop: {
        select: { budgetAmount: true, budgetCurrency: true, updatedAt: true },
      },
      reports: {
        select: {
          id: true,
          createdAt: true,
          url: true,
          location: true,
          reason: true,
          explanation: true,
          name: true,
          email: true,
          status: true,
        },
        orderBy: { createdAt: "asc" },
      },
      // "Report outdated info" (item 22.16b).
      corrections: {
        select: {
          id: true,
          createdAt: true,
          robotSlug: true,
          area: true,
          text: true,
          email: true,
          status: true,
        },
        orderBy: { createdAt: "asc" },
      },
      importJobs: {
        select: {
          id: true,
          repoUrl: true,
          ref: true,
          commitSha: true,
          kind: true,
          status: true,
          prefill: true,
          aiFields: true,
          createdAt: true,
          updatedAt: true,
          robot: { select: { slug: true } },
        },
        orderBy: { createdAt: "asc" },
      },
      // Kept 30 days (docs/AI_ASSISTANT.md §1.11).
      assistantQuestions: {
        select: {
          createdAt: true,
          robot: { select: { slug: true } },
          question: true,
          outcome: true,
          answer: true,
          citations: true,
          model: true,
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!user) return null;
  const reviewed = await db.importJob.findMany({
    where: { reviewedById: userId },
    select: { id: true, repoUrl: true, status: true, reviewedAt: true },
    orderBy: { reviewedAt: "asc" },
  });
  // The robotheca.yaml generator's requests (track A), kept 7 days.
  const proposals = await db.robothecaYamlProposal.findMany({
    where: { userId },
    select: {
      repoUrl: true,
      status: true,
      commitSha: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });
  // "Suggest a correction" (track A, B12), kept a year.
  const suggestions = await db.correctionSuggestion.findMany({
    where: { userId },
    select: {
      robotSlug: true,
      field: true,
      value: true,
      source: true,
      credit: true,
      status: true,
      createdAt: true,
      decidedAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return {
    about:
      "Everything Robotheca stores about you, as of exportedAt. Sign-in tokens from GitHub or Google are not included: Robotheca never uses them. See /privacy.",
    exportedAt: new Date().toISOString(),
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      githubId: user.githubId,
      githubLogin: user.login,
      picture: user.image,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    signInMethods: user.accounts.map((a) => ({
      provider: a.providerId,
      accountId: a.accountId,
      linkedAt: a.createdAt,
    })),
    sessions: user.sessions,
    imports: user.importJobs.map(({ prefill, robot, ...job }) => ({
      ...job,
      robotCard: prefill,
      robot: robot?.slug ?? null,
    })),
    robotsYouManage: user.robots,
    robotsYouSuggested: user.suggestedRobots,
    suggestionsYouReviewed: reviewed,
    favourites: user.favourites.map((f) =>
      f.robot
        ? { robot: f.robot.slug, at: f.createdAt }
        : f.software?.kind === "AI_MODEL"
          ? { aiModel: f.software.slug, at: f.createdAt }
          : { software: f.software?.slug ?? null, at: f.createdAt },
    ),
    builds: user.builds.map((b) => ({
      robot: b.robot.slug,
      completedSteps: b.completedSteps,
      startedAt: b.startedAt,
    })),
    partsYouOwn: user.ownedParts,
    yourWorkshop: user.workshop,
    reportsYouSent: user.reports,
    outdatedInfoYouReported: user.corrections,
    questionsToTheAssistant: user.assistantQuestions.map(({ robot, ...q }) => ({
      ...q,
      robot: robot?.slug ?? null,
    })),
    robothecaYamlRequests: proposals,
    correctionsYouSuggested: suggestions,
    // "I'd build this" (track A, B13): kept until taken back.
    robotsYouWouldBuild: await interestsOf(db, userId),
  };
}
