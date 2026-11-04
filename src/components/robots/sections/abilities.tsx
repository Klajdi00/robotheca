import { RobotSection } from "@/components/robots/robot-section";
import type { RobotPageData } from "@/lib/data/robots";

// "What it can do" (Phase 7): Robotheca's notes from the project's own
// documents, in English, for every license.

export function Abilities({
  data,
  letter,
}: {
  data: RobotPageData;
  letter?: string;
}) {
  const capabilities = data.about?.capabilities ?? [];
  if (capabilities.length === 0) return null;
  return (
    <RobotSection
      id="abilities"
      letter={letter}
      title="What it can do: Robotheca's summary"
      aside="Written by Robotheca from the project's documents, not by its creator"
    >
      <ul className="mt-1 grid gap-x-12 sm:grid-cols-2">
        {capabilities.map((c) => (
          <li
            key={c}
            className="border-b border-border py-2.5 text-[15px] leading-normal"
          >
            {c}
          </li>
        ))}
      </ul>
    </RobotSection>
  );
}
