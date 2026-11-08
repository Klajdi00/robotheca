import Link from "next/link";
import { External, linkStyle } from "@/components/robots/page-ui";
import { RobotSection } from "@/components/robots/robot-section";
import type { RobotPageData } from "@/lib/data/robots";
import type { AiEvidence } from "@/lib/robots/ai";
import { filesHref } from "@/lib/robots/repo-files";
import { thingiverseDesign } from "@/lib/robots/thingiverse";

// "Works with AI" (public beta step 3b, approved by the owner on
// 2026-10-11, built 2026-10-14): why this robot has the label, each reason
// with its proof: a file or folder at the pinned commit, robot.yaml, or
// Robotheca's notes. Read from the file list and the notes, never guessed
// (src/lib/robots/ai.ts); nothing in the repository is opened or run.

const proofLink = `inline-flex min-h-11 items-center ${linkStyle}`;

function Proof({
  evidence,
  slug,
  onThingiverse,
}: {
  evidence: AiEvidence;
  slug: string;
  onThingiverse: boolean;
}) {
  switch (evidence.source) {
    case "files":
      return evidence.path ? (
        <Link
          href={filesHref(slug, evidence.path)}
          rel="nofollow"
          className={proofLink}
        >
          <span className="sr-only">In the project files: </span>
          <span className="font-mono text-[13px] break-all">
            {evidence.path}
          </span>
        </Link>
      ) : null;
    case "robot.yaml":
      // An ai_models entry: the model's own page; otherwise the robot.yaml
      // Robotheca holds for this robot (software.framework).
      return evidence.url && !onThingiverse ? (
        <External href={evidence.url} className={proofLink}>
          <span className="break-all">{evidence.url}</span>
        </External>
      ) : evidence.url ? (
        // A Thingiverse design: named, not linked.
        <span className="break-all">{evidence.url}</span>
      ) : (
        <a href={`/robots/${slug}/robotheca.yaml`} className={proofLink}>
          <span className="sr-only">Stated in </span>
          <span className="font-mono text-[13px]">robotheca.yaml</span>
        </a>
      );
    case "capabilities":
      return (
        <a href="#abilities" className={proofLink}>
          Robotheca&apos;s summary: What it can do
        </a>
      );
    case "how-to-run":
      return (
        <a href="#software" className={proofLink}>
          Robotheca&apos;s summary: How to run it
        </a>
      );
  }
}

export function WorksWithAi({
  data,
  letter,
}: {
  data: RobotPageData;
  letter?: string;
}) {
  const { ai, robot } = data;
  if (ai.length === 0) return null;
  return (
    <RobotSection id="ai" letter={letter} title="Works with AI">
      <p className="mt-3 max-w-[820px] text-[14px] leading-normal text-muted">
        Found by Robotheca in the project&apos;s files
        {thingiverseDesign(robot.sourceRepo) ? (
          ""
        ) : (
          <>
            {" "}
            at commit{" "}
            <span className="font-mono">{robot.sourceRef.slice(0, 7)}</span>
          </>
        )}
        , its robotheca.yaml and Robotheca&apos;s notes on its documents. Never
        guessed; Robotheca doesn&apos;t run the code.
      </p>
      <ul className="mt-2 grid gap-x-12 border-t border-border sm:grid-cols-2">
        {ai.map((evidence, i) => (
          <li
            key={`${i}:${evidence.text}`}
            className="flex flex-col border-b border-border pt-2.5"
          >
            {evidence.kind === "notes" ? (
              <p className="text-[15px] leading-normal">“{evidence.text}”</p>
            ) : (
              <p className="text-[15px] leading-normal font-semibold">
                {evidence.text}
              </p>
            )}
            <Proof
              evidence={evidence}
              slug={robot.slug}
              onThingiverse={Boolean(thingiverseDesign(robot.sourceRepo))}
            />
          </li>
        ))}
      </ul>
    </RobotSection>
  );
}
