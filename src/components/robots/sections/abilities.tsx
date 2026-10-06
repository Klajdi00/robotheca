import { panel, sourceNote } from "@/components/robots/page-ui";
import type { RobotPageData } from "@/lib/data/robots";

// "What it can do" (Phase 7): Robotheca's notes from the project's own
// documents, in English, for every license.

export function Abilities({ data }: { data: RobotPageData }) {
  const capabilities = data.about?.capabilities ?? [];
  if (capabilities.length === 0) return null;
  return (
    <section
      id="abilities"
      aria-labelledby="abilities-title"
      className={`scroll-mt-4 ${panel}`}
    >
      <h2 id="abilities-title" className="mb-1 text-[19px] font-extrabold">
        What it can do
      </h2>
      <p className={sourceNote}>
        Written by Robotheca from the project&apos;s documents.
      </p>
      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-text-2">
        {capabilities.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </section>
  );
}
