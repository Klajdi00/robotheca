import Link from "next/link";
import { type SimReady, simReadyShown } from "@/lib/simulate/sim-ready";

// "Sim-ready" (BUILD_PLAN 2b), on the robot page's Simulation section and
// the Try page (not on cards: those are track C's). It says what was
// checked and at which commit, and links to /sim-ready. A robot that is
// not Sim-ready shows nothing here: its page already offers what it can.

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export function SimReadyBadge({
  simReady,
  className = "",
}: {
  simReady: SimReady;
  className?: string;
}) {
  // Off until the owner has seen the dry run (simReadyShown).
  if (!simReady.ready || !simReadyShown()) return null;
  return (
    <div
      className={`flex max-w-[68ch] flex-col gap-1 border-l-2 border-text pl-3 ${className}`}
    >
      <p className="text-[15px] text-text-2">
        <strong className="mr-1.5 inline-flex items-center rounded-button border-2 border-text px-2 py-0.5 text-[13px] font-extrabold tracking-wide text-text uppercase">
          Sim-ready
        </strong>
        Its model loads in MuJoCo as its creator wrote it, and holds together
        with gravity: checked at commit{" "}
        <span className="font-mono">{simReady.commit.slice(0, 7)}</span> on{" "}
        {day(simReady.checkedAt)}.
      </p>
      {simReady.fallsOver && (
        // The owner, 2026-11-08: a robot that tips over without its own
        // controller is still Sim-ready; its page says why it falls.
        <p className="text-[15px] text-text-2">
          It falls over in the simulation: standing needs its creator&apos;s own
          controller, which the simulation does not run.
        </p>
      )}
      <Link
        href="/sim-ready"
        className="inline-flex min-h-11 items-center self-start text-[14px] font-semibold text-link hover:text-link-hover"
      >
        What Sim-ready means
      </Link>
    </div>
  );
}
