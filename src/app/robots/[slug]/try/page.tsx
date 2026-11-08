import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/layout/section";
import { SimReadyBadge } from "@/components/simulate/sim-ready-badge";
import { Simulator } from "@/components/simulate/simulator";
import { getSimulation } from "@/lib/data/robots";
import { walksOnLegs } from "@/lib/robots/legged";
import { thingiverseDesign, thingUrl } from "@/lib/robots/thingiverse";
import { ADJUSTMENT_TEXT } from "@/lib/simulate/adjust";

// "Try it in the browser" (Phase 8): the robot in MuJoCo, in the visitor's
// browser. A page of its own, so the robot page stays light.

type Props = PageProps<"/robots/[slug]/try">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await getSimulation(slug);
  if (!found?.plan) return {};
  return {
    title: `Try ${found.robot.name} in the browser`,
    description: `Move ${found.robot.name}'s joints in a physics simulation (MuJoCo) running in your browser, from the creator's files on GitHub.`,
    alternates: { canonical: `/robots/${slug}/try` },
    // A tool on one template, not a page to find on its own: the robot
    // page is (Search Console plan, the owner's OK, 2026-10-30).
    robots: { index: false, follow: true },
  };
}

export default async function TryPage({ params }: Props) {
  const { slug } = await params;
  const found = await getSimulation(slug);
  if (!found?.plan) notFound();
  const { robot, plan, simReady } = found;
  // No Try it on Robotheca for a Thingiverse design (the owner, 2026-11-05).
  const thing = thingiverseDesign(robot.sourceRepo);
  if (thing) redirect(thingUrl(thing));

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <div className="flex flex-col gap-2">
          <Link
            href={`/robots/${robot.slug}`}
            className="inline-flex min-h-11 items-center self-start text-[14px] text-text-2 hover:text-text"
          >
            ← {robot.name}
          </Link>
          <h1 className="text-[clamp(26px,3vw,36px)] leading-tight font-extrabold">
            Try {robot.name} in the browser
          </h1>
        </div>
        <SimReadyBadge simReady={simReady} />
        {plan.adjustments && plan.adjustments.length > 0 && (
          <p className="max-w-[68ch] border-l-2 border-text pl-3 text-[15px] text-text-2">
            <strong className="text-text">
              Physics adjusted to run in the browser.
            </strong>{" "}
            MuJoCo refuses this model as its creator wrote it, so it loads here
            with{" "}
            {plan.adjustments.length === 1 ? "one change" : "these changes"}, in
            your browser only (the creator&apos;s files are unchanged):{" "}
            {plan.adjustments.map((a) => ADJUSTMENT_TEXT[a]).join("; ")}.
          </p>
        )}
        <Simulator plan={plan} legged={walksOnLegs(robot.category)} />
        <p className="border-t border-border pt-4 text-[13px] text-muted">
          Model by {robot.sourceOwner ? `@${robot.sourceOwner}` : "the creator"}
          , from {robot.sourceRepo.replace("https://github.com/", "")} at commit{" "}
          <span className="font-mono">{robot.sourceRef.slice(0, 7)}</span>, read
          from GitHub in your browser. Hardware license: {robot.hardwareLicense}
          ; software license: {robot.softwareLicense}. The simulation shows how
          the model moves, not how the real robot will behave.
        </p>
      </Container>
    </div>
  );
}
