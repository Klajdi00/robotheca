import Link from "next/link";

// The home page's numbers band (item 22.10, the owner's choice 1A of
// 2026-11-08): one line on the light band under the headline, every figure
// counted as /numbers counts it (src/lib/robots/numbers.ts) and linked to
// what it counts. Plain text in a ruled band: no counters, no boxes
// (docs/DESIGN.md).

export interface NumbersLineFigures {
  robots: number;
  ready: number;
  software: number;
  models: number;
}

const figure =
  "text-[22px] leading-none font-extrabold [font-stretch:62%] tabular-nums";
const item =
  "inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:text-link-hover hover:underline";

export function NumbersLine({ figures }: { figures: NumbersLineFigures }) {
  // An empty library shows no band (the home page has its empty state).
  if (figures.robots === 0) return null;
  const entries = [
    { value: figures.robots, label: "robots", href: "/explore" },
    {
      value: figures.ready,
      label: "ready to build",
      href: "/collections/ready-to-build",
    },
    { value: figures.software, label: "software projects", href: "/software" },
    { value: figures.models, label: "AI models", href: "/ai-models" },
  ].filter((e) => e.value > 0);

  return (
    <section
      aria-labelledby="home-numbers"
      className="border-y border-border-light bg-band px-4 py-1"
    >
      <div className="flex flex-wrap items-center gap-x-[18px] text-[15px]">
        <h2
          id="home-numbers"
          className="inline-flex min-h-11 items-center font-semibold text-muted-dark"
        >
          In the library today
        </h2>
        <ul className="flex flex-wrap items-center gap-x-[18px]">
          {entries.map((e) => (
            <li key={e.href} className="flex">
              <Link href={e.href} className={item}>
                <span className={figure}>{e.value.toLocaleString("en")}</span>
                {e.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/numbers"
          className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:text-link-hover sm:ml-auto"
        >
          How we count
        </Link>
      </div>
    </section>
  );
}
