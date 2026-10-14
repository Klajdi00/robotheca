import Link from "next/link";
import {
  External,
  linkStyle,
  panel,
  sourceNote,
} from "@/components/robots/page-ui";
import type { RobotPageData } from "@/lib/data/robots";
import type { AiEvidence } from "@/lib/robots/ai";
import { filesHref } from "@/lib/robots/repo-files";

// "Works with AI" (public beta step 3b, approved by the owner on
// 2026-10-11, built 2026-10-14): why this robot has the label, each reason
// with its proof: a file or folder at the pinned commit, robot.yaml, or
// Robotheca's notes. Read from the file list and the notes, never guessed
// (src/lib/robots/ai.ts); nothing in the repository is opened or run.

const proofLink = `inline-flex min-h-11 items-center ${linkStyle}`;

function Proof({ evidence, slug }: { evidence: AiEvidence; slug: string }) {
  switch (evidence.source) {
    case "files":
      return evidence.path ? (
        <Link href={filesHref(slug, evidence.path)} className={proofLink}>
          <span className="sr-only">In the project files: </span>
          <span className="font-mono text-[13px] break-all">
            {evidence.path}
          </span>
        </Link>
      ) : null;
    case "robot.yaml":
      // An ai_models entry: the model's own page; otherwise the robot.yaml
      // Robotheca holds for this robot (software.framework).
      return evidence.url ? (
        <External href={evidence.url} className={proofLink}>
          <span className="break-all">{evidence.url}</span>
        </External>
      ) : (
        <a href={`/robots/${slug}/robot.yaml`} className={proofLink}>
          <span className="sr-only">Stated in </span>
          <span className="font-mono text-[13px]">robot.yaml</span>
        </a>
      );
    case "capabilities":
      return (
        <a href="#abilities" className={proofLink}>
          Robotheca&apos;s notes: What it can do
        </a>
      );
    case "how-to-run":
      return (
        <a href="#software" className={proofLink}>
          Robotheca&apos;s notes: How to run it
        </a>
      );
  }
}

export function WorksWithAi({ data }: { data: RobotPageData }) {
  const { ai, robot } = data;
  if (ai.length === 0) return null;
  return (
    <section
      id="ai"
      aria-labelledby="ai-title"
      className={`scroll-mt-4 ${panel}`}
    >
      <h2 id="ai-title" className="mb-1 text-[19px] font-extrabold">
        Works with AI
      </h2>
      <p className={sourceNote}>
        Found by Robotheca in the project&apos;s files at commit{" "}
        <span className="font-mono">{robot.sourceRef.slice(0, 7)}</span>, its
        robot.yaml and Robotheca&apos;s notes on its documents. Never guessed;
        Robotheca doesn&apos;t run the code.
      </p>
      <ul className="flex flex-col gap-2">
        {ai.map((evidence, i) => (
          <li key={`${i}:${evidence.text}`} className="flex flex-col">
            {evidence.kind === "notes" ? (
              <p className="text-[15px] leading-relaxed text-text-2">
                “{evidence.text}”
              </p>
            ) : (
              <p className="text-[15px] leading-relaxed font-semibold">
                {evidence.text}
              </p>
            )}
            <Proof evidence={evidence} slug={robot.slug} />
          </li>
        ))}
      </ul>
    </section>
  );
}
