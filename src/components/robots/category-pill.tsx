import type { RobotCategory } from "@/lib/robot-yaml";
import { cx } from "@/lib/cx";
import { CATEGORY_LABELS } from "@/lib/robots/explore";

// Colours from docs/DESIGN.md (category pills, light background).
const COLORS: Record<RobotCategory, string> = {
  humanoid: "bg-pill-humanoid-bg text-pill-humanoid",
  quadruped: "bg-pill-quadruped-bg text-pill-quadruped",
  // Legged too: the quadrupeds' colours.
  hexapod: "bg-pill-quadruped-bg text-pill-quadruped",
  arm: "bg-pill-arm-bg text-pill-arm",
  rover: "bg-pill-wheeled-bg text-pill-wheeled",
  self_driving_scale: "bg-pill-wheeled-bg text-pill-wheeled",
  drone: "bg-pill-drone-bg text-pill-drone",
  home: "bg-pill-printable-bg text-pill-printable",
  other: "bg-pill-drone-bg text-pill-drone",
};

export function CategoryPill({
  category,
  className,
}: {
  category: RobotCategory;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex rounded-chip px-2 py-0.5 text-[12px] font-semibold",
        COLORS[category],
        className,
      )}
    >
      {CATEGORY_LABELS[category]}
    </span>
  );
}
