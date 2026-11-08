import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/section";
import { inlineLink } from "@/components/robots/page-ui";
import { GUIDE_PATH } from "@/lib/robot-yaml";
import { simReadyShown } from "@/lib/simulate/sim-ready";
import { RobothecaYamlChecker } from "./checker";

// /robotheca-yaml/check (BUILD_PLAN item 2; docs/ROBOTHECA_YAML_PLAN.md):
// a creator pastes or chooses their robotheca.yaml and sees each problem in
// plain words, with its line. Checked in the browser (checker.tsx).

// Made again every 5 minutes on the server, so the Sim-ready switch
// (SIM_READY_LABEL, read at render) takes effect without a new build.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Check your robotheca.yaml",
  description:
    "Paste or choose your robot's robotheca.yaml and see each problem in plain words, with its line. The file is checked in your browser: nothing is sent or kept.",
  alternates: { canonical: "/robotheca-yaml/check" },
};

export default function RobothecaYamlCheckPage() {
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <div className="flex max-w-[860px] flex-col gap-8">
          <header className="flex flex-col gap-3">
            <h1 className="text-[clamp(32px,4vw,48px)] leading-[1.05] font-extrabold tracking-[-0.03em]">
              Check your robotheca.yaml
            </h1>
            <p className="text-[19px] leading-relaxed text-text-2">
              Paste your file or choose it on your computer. Each problem is
              shown in plain words, with its line.
            </p>
            <p className="text-[15px] leading-relaxed text-text-2">
              Your file is checked in your browser: nothing is sent to
              Robotheca, and nothing is kept. Files named{" "}
              <code className="font-mono">robot.yaml</code>, the old name, are
              checked the same way. What each field means is in{" "}
              <Link href={GUIDE_PATH} className={inlineLink}>
                the robotheca.yaml guide
              </Link>
              .
            </p>
          </header>
          <RobothecaYamlChecker simReady={simReadyShown()} />
        </div>
      </Container>
    </div>
  );
}
