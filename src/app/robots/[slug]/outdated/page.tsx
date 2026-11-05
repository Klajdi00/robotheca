import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CorrectionForm } from "@/components/corrections/correction-form";
import { Container } from "@/components/layout/section";
import { correctionsShown } from "@/lib/corrections/correction";
import { db } from "@/lib/db";
import { publicRobots } from "@/lib/robots/visibility";

export const metadata: Metadata = {
  title: "Report outdated info",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";

// "Report outdated info" on every robot page (item 22.16b, the owner's yes
// of 2026-11-05): a price, a part, a license… that has changed. A person
// reads each one on /admin/reports.
export default async function OutdatedPage({
  params,
}: PageProps<"/robots/[slug]/outdated">) {
  if (!correctionsShown()) notFound();
  const { slug } = await params;
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug }),
    select: { slug: true, name: true },
  });
  if (!robot) notFound();

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <div className="flex max-w-[70ch] flex-col gap-5 text-[16px] leading-relaxed text-text-2">
          <p className="text-[14px]">
            <Link href={`/robots/${robot.slug}`} className={link}>
              {robot.name}
            </Link>
          </p>
          <h1 className="text-[clamp(30px,3.4vw,40px)] leading-tight font-extrabold text-text">
            Report outdated info
          </h1>
          <p>
            Tell us if something on this page has changed since it was read from
            the repository: a price, a part, the license, a photo. A person
            reads each one and checks the page; nothing changes by itself. For
            content that is illegal or against our terms, use{" "}
            <Link href={`/robots/${robot.slug}/report`} className={link}>
              Report this robot
            </Link>{" "}
            instead.
          </p>
          <CorrectionForm slug={robot.slug} robotName={robot.name} />
        </div>
      </Container>
    </div>
  );
}
