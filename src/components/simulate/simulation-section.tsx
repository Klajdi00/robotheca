import Link from "next/link";
import { RobotSection } from "@/components/robots/robot-section";
import type { SimReady } from "@/lib/simulate/sim-ready";
import { SimReadyBadge } from "./sim-ready-badge";

// The robot page's Simulation section (track B's own component): "Try it
// in the browser" and, when the worker's check passed, the Sim-ready label.
// The page places it only for robots that load in MuJoCo.

export function SimulationSection({
  slug,
  name,
  simReady,
}: {
  slug: string;
  name: string;
  simReady: SimReady;
}) {
  return (
    <RobotSection id="simulation" title="Simulation">
      <SimReadyBadge simReady={simReady} className="mt-3" />
      <p className="mt-3 max-w-[68ch] text-[15px] text-text-2">
        {name} runs in MuJoCo in your browser, from the creator&apos;s own files
        at the pinned commit: move each joint within its real limits.
      </p>
      <Link
        href={`/robots/${slug}/try`}
        className="mt-3 inline-flex min-h-11 items-center rounded-button border-2 border-text px-4 text-[15px] font-bold hover:bg-panel-2"
      >
        Try it in the browser
      </Link>
    </RobotSection>
  );
}
