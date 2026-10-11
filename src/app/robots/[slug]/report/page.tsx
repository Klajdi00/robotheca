import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { ReportForm } from "@/components/reports/report-form";
import { db } from "@/lib/db";
import { publicRobots } from "@/lib/robots/visibility";
import { contactEmail, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Report a robot",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";

// "Report" on every robot page (DSA Art. 16, public beta step 2): anyone,
// signed in or not, tells Robotheca about content they think is illegal or
// against the terms of use.
export default async function ReportPage({
  params,
}: PageProps<"/robots/[slug]/report">) {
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
            Report this robot
          </h1>
          <p>
            Tell us if something on this page is illegal or against our{" "}
            <Link href="/terms" className={link}>
              terms of use
            </Link>
            . A person reads every report and decides; we tell you what we
            decided. For a question or a correction instead, write to{" "}
            <a href={`mailto:${contactEmail}`} className={link}>
              {contactEmail}
            </a>{" "}
            or ask the creator on GitHub.
          </p>
          <ReportForm
            slug={robot.slug}
            robotName={robot.name}
            pageUrl={`${siteUrl}/robots/${robot.slug}`}
          />
        </div>
      </Container>
    </div>
  );
}
