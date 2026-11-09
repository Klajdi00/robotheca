import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { h2, LegalPage, list } from "@/components/legal/legal-page";
import { PHYSICS_LIMITS, SETTLE_SECONDS } from "@/lib/simulate/physics";
import { simReadyShown } from "@/lib/simulate/sim-ready";

// /sim-ready (BUILD_PLAN 2b): what the "Sim-ready" label means, in plain
// words. The rule is src/lib/simulate/sim-ready.ts and its checks
// src/lib/simulate/physics.ts: change this page with them.

export const metadata: Metadata = {
  title: "What Sim-ready means",
  description:
    "When Robotheca labels a robot Sim-ready: its model loads in the MuJoCo physics simulator as its creator wrote it, and holds together with gravity.",
  alternates: { canonical: "/sim-ready" },
};

export default async function SimReadyPage() {
  // Read on each visit: the switch is the server's, not the build's.
  await connection();
  if (!simReadyShown()) notFound();
  return (
    <LegalPage title="What Sim-ready means" updated="9 November 2026">
      <p>
        A robot is <strong className="text-text">Sim-ready</strong> when its
        creator&apos;s own model file (URDF, or a MuJoCo scene beside it) works
        in a physics simulator. Robotheca checks it in MuJoCo, the simulator
        that runs in &ldquo;Try it in the browser&rdquo;, at the exact commit
        the robot page points to.
      </p>

      <h2 className={h2}>What is checked</h2>
      <ul className={list}>
        <li>
          The model loads in MuJoCo as its creator wrote it. A model that loads
          only after Robotheca changed its masses, inertias or meshes is not
          Sim-ready (simplifying a very detailed mesh does not count as a
          change: it keeps the robot&apos;s physics).
        </li>
        <li>
          Every moving part has a real mass and inertia, every sliding joint has
          limits, and every joint has a motor or an effort limit, or follows a
          joint that has one (like a gripper&apos;s second finger).
        </li>
        <li>
          It holds together: the robot runs for {SETTLE_SECONDS} seconds with
          gravity, held where it starts (joints driven by torque motors are held
          by Robotheca&apos;s own joint targets, as in &ldquo;Try it in the
          browser&rdquo;). No number becomes invalid, MuJoCo never has to reset
          it, no part moves more than {PHYSICS_LIMITS.extents} times the
          robot&apos;s size (at least {PHYSICS_LIMITS.minDisplacement} m) from
          where it started, and in its last half second no part moves more than{" "}
          {PHYSICS_LIMITS.endDrift * 100} cm (a part that only shakes in place
          counts as still).
        </li>
      </ul>

      <h2 className={h2}>What it does not say</h2>
      <ul className={list}>
        <li>
          That the real robot behaves like the simulation. The check shows the
          model is usable in a simulator, not that its masses or motors match
          the real parts.
        </li>
        <li>
          That you can train a robot in simulation out of the box: that needs a
          task (a scene, goals, rewards), which robot projects rarely ship.
        </li>
        <li>
          That it stands on its own. A robot that balances (a humanoid, a robot
          dog) needs its creator&apos;s controller to stand, which the check
          does not run: if it falls over in the check, it is still Sim-ready,
          and its page says so.
        </li>
      </ul>

      <h2 className={h2}>When it changes</h2>
      <p>
        The label belongs to one commit. When a robot page moves to a newer
        commit of the creator&apos;s files, the check runs again, and the label
        shows only once the new files pass.
      </p>
    </LegalPage>
  );
}
