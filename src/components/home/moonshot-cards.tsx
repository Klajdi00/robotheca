import { RobotCard } from "@/components/robots/robot-card";
import { SoftwareCard } from "@/components/software/catalogue/software-card";
import type { Moonshot } from "@/lib/moonshots";

// The Moonshots' cards (src/lib/moonshots.ts): robots with their photo,
// software and AI models as text cards, and "Experimental, check your
// local rules" under anything that carries a person or flies heavy.

export function MoonshotCards({
  items,
  rateDate,
}: {
  items: Moonshot[];
  rateDate: string | null;
}) {
  return (
    <ul className="mt-5 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 min-[900px]:grid-cols-3 min-[1200px]:grid-cols-4">
      {items.map((item) => (
        <li
          key={`${item.kind}-${item.kind === "robot" ? item.robot.slug : item.entry.slug}`}
          className="flex flex-col gap-1.5"
        >
          {item.kind === "robot" ? (
            <RobotCard robot={item.robot} rateDate={rateDate} />
          ) : (
            <SoftwareCard entry={item.entry} />
          )}
          {item.experimental && (
            <p className="text-[13px] font-semibold text-warning">
              Experimental, check your local rules
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
