import type { ExecutableFiles, ExecutableKind } from "@/lib/robots/executables";
import { fileUrl, type PinnedRepo } from "@/lib/robots/links";

// docs/SECURITY.md §1.1: the warning for repositories with programs,
// scripts or firmware. The wording is decided; keep it as is.

export const EXECUTABLES_WARNING =
  "This repository contains executable files that Robotheca doesn't check. Only run them if you trust the creator.";

const KIND_LABELS: Record<ExecutableKind, [string, string]> = {
  program: ["program or installer", "programs or installers"],
  script: ["script", "scripts"],
  firmware: ["firmware image", "firmware images"],
  marked: ["file marked executable", "files marked executable"],
};

export function kindsSummary(files: ExecutableFiles): string {
  return (Object.entries(files.byKind) as Array<[ExecutableKind, number]>)
    .map(([kind, n]) => `${n} ${KIND_LABELS[kind][n === 1 ? 0 : 1]}`)
    .join(", ");
}

export function ExecutablesNote({
  files,
  repo,
}: {
  files: ExecutableFiles;
  repo: PinnedRepo;
}) {
  return (
    <div
      role="note"
      aria-label="Executable files"
      className="border-l-2 border-warning py-1 pl-3 text-[14px] leading-snug text-warning"
    >
      <p className="font-semibold">{EXECUTABLES_WARNING}</p>
      <details className="mt-1">
        <summary className="inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4">
          Which files ({kindsSummary(files)})
        </summary>
        <ul className="flex flex-col pb-1">
          {files.paths.map((path) => (
            <li key={path}>
              <a
                href={fileUrl(repo, path)}
                rel="noopener noreferrer"
                target="_blank"
                className="inline-flex min-h-11 items-center font-mono text-[13px] break-all underline underline-offset-4"
              >
                {path}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
          {files.count > files.paths.length && (
            <li>and {files.count - files.paths.length} more</li>
          )}
        </ul>
      </details>
    </div>
  );
}
