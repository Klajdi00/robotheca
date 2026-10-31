import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import type { GuideSection } from "@/lib/guides/types";
import { getUser, isAdmin } from "@/lib/session";

// The step-by-step guides waiting for a person, and those decided
// (docs/GUIDES_PLAN.md). Written by `npm run guides:write`.

export const metadata: Metadata = {
  title: "Step-by-step guides",
  robots: { index: false },
};

const STATUS: Record<string, string> = {
  DRAFT: "Waiting for you",
  PUBLISHED: "Published",
  REJECTED: "Rejected",
  REPLACED: "Replaced by a newer one",
};
const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default async function GuidesPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const guides = await db.robotGuide.findMany({
    select: {
      id: true,
      status: true,
      blocking: true,
      costUsd: true,
      createdAt: true,
      sections: true,
      robot: { select: { slug: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Step-by-step guides
        </h1>
        <p className="mt-2 max-w-[700px] text-[16px] text-text-2">
          Robotheca&apos;s steps, written from a creator&apos;s guide where its
          licence allows it. None shows on a robot page before you publish it.
          Open one to read every difference from the original.
        </p>
        {guides.length === 0 ? (
          <p className="mt-6 text-[16px]">No guide has been written yet.</p>
        ) : (
          <div className="relative mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-[15px]">
              <thead>
                <tr className="border-b-2 border-text text-left">
                  <th scope="col" className="py-2 pr-3">
                    Robot
                  </th>
                  <th scope="col" className="py-2 pr-3">
                    Status
                  </th>
                  <th scope="col" className="py-2 pr-3">
                    Steps
                  </th>
                  <th scope="col" className="py-2 pr-3">
                    Differences
                  </th>
                  <th scope="col" className="py-2 pr-3">
                    To fix first
                  </th>
                  <th scope="col" className="py-2 pr-3">
                    AI cost
                  </th>
                  <th scope="col" className="py-2">
                    Written
                  </th>
                </tr>
              </thead>
              <tbody>
                {guides.map((g) => {
                  const sections = g.sections as unknown as GuideSection[];
                  return (
                    <tr key={g.id} className="border-b border-border">
                      <td className="py-2 pr-3">
                        <Link
                          href={`/admin/guides/${g.id}`}
                          className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4"
                        >
                          {g.robot.name}
                        </Link>
                      </td>
                      <td className="py-2 pr-3">{STATUS[g.status]}</td>
                      <td className="py-2 pr-3">
                        {sections.reduce((n, s) => n + s.steps.length, 0)}
                      </td>
                      <td className="py-2 pr-3">
                        {sections.reduce((n, s) => n + s.differences.length, 0)}
                      </td>
                      <td className="py-2 pr-3">{g.blocking}</td>
                      <td className="py-2 pr-3">${g.costUsd.toFixed(2)}</td>
                      <td className="py-2">{day.format(g.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Container>
    </div>
  );
}
