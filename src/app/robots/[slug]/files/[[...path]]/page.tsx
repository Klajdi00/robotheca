import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FileView } from "@/components/robots/files/file-view";
import { Container } from "@/components/layout/section";
import { getRobotFiles, getTranslation } from "@/lib/data/robots";
import { thingiverseDesign, thingUrl } from "@/lib/robots/thingiverse";
import { formatBytes } from "@/lib/model/viewer";
import { rawUrl } from "@/lib/robots/links";
import {
  fileKind,
  fileSize,
  folderReadme,
  isFile,
  isFolder,
  listFolder,
} from "@/lib/robots/repo-files";

// The project files browser (Phase 7): a robot's repository at the pinned
// commit, browsed like on GitHub without leaving Robotheca.

type Props = PageProps<"/robots/[slug]/files/[[...path]]">;

function decodeSegments(segments: string[] | undefined): string {
  return (segments ?? [])
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    })
    .join("/");
}

const encodePath = (p: string) =>
  p.split("/").map(encodeURIComponent).join("/");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, path } = await params;
  const robot = await getRobotFiles(slug);
  if (!robot) return {};
  const current = decodeSegments(path);
  return {
    title: `${current || "Files"} · ${robot.name}`,
    // The files are the creator's: the robot page is what search engines get.
    robots: { index: false },
  };
}

export default async function FilesPage({ params }: Props) {
  const { slug, path } = await params;
  const robot = await getRobotFiles(slug);
  if (!robot) notFound();
  // A Thingiverse design's files are on Thingiverse (the owner, 2026-11-05).
  const thing = thingiverseDesign(robot.sourceRepo);
  if (thing) redirect(thingUrl(thing));
  const current = decodeSegments(path);
  const filesBase = `/robots/${robot.slug}/files`;
  const repo = { sourceRepo: robot.sourceRepo, sourceRef: robot.sourceRef };
  const rawBase = rawUrl(repo, "")?.replace(/\/$/, "") ?? "";
  const tree = robot.tree;
  const sha = robot.sourceRef.slice(0, 7);

  const crumbs = current ? current.split("/") : [];
  const header = (
    <div className="flex flex-col gap-3">
      <Link
        href={`/robots/${robot.slug}`}
        className="inline-flex min-h-11 items-center text-[14px] text-text-2 hover:text-text"
      >
        ← {robot.name}
      </Link>
      <h1 className="text-[clamp(26px,3vw,36px)] leading-tight font-extrabold">
        Project files
      </h1>
      <nav aria-label="Folder" className="font-mono text-[14px]">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link
              href={filesBase}
              className="text-link underline-offset-4 hover:underline"
            >
              {robot.sourceRepo.replace("https://github.com/", "")}
            </Link>
          </li>
          {crumbs.map((part, i) => {
            const to = crumbs.slice(0, i + 1).join("/");
            const last = i === crumbs.length - 1;
            return (
              <li key={to} className="flex items-center gap-1">
                <span aria-hidden="true" className="text-muted">
                  /
                </span>
                {last ? (
                  <span aria-current="page">{part}</span>
                ) : (
                  <Link
                    href={`${filesBase}/${encodePath(to)}`}
                    className="text-link underline-offset-4 hover:underline"
                  >
                    {part}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
  const credits = (
    <p className="border-t border-border pt-4 text-[13px] text-muted">
      Files by {robot.sourceOwner ? `@${robot.sourceOwner}` : "the creator"}, at
      commit <span className="font-mono">{sha}</span>, read from GitHub in your
      browser. Hardware license: {robot.hardwareLicense}; software license:{" "}
      {robot.softwareLicense}. Robotheca doesn&apos;t review code: read it
      before running it.
    </p>
  );

  if (!tree) {
    return (
      <div className="flex-1 bg-bg text-text">
        <Container className="flex flex-col gap-6 py-10 sm:py-14">
          {header}
          <p className="rounded-card border border-dashed border-border-strong p-6 text-[15px] text-text-2">
            The file list of this robot appears after its next check.
          </p>
        </Container>
      </div>
    );
  }

  if (current && isFile(tree, current)) {
    const size = fileSize(tree, current) ?? 0;
    const translation =
      fileKind(current) === "markdown"
        ? await getTranslation(robot, current)
        : null;
    return (
      <div className="flex-1 bg-bg text-text">
        <Container className="flex flex-col gap-6 py-10 sm:py-14">
          {header}
          <p className="text-[14px] text-muted">{formatBytes(size)}</p>
          {robot.executablePaths.has(current) && (
            <p
              role="note"
              className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
            >
              This is a program or script that Robotheca doesn&apos;t check.
              Only run it if you trust the creator.
            </p>
          )}
          <FileView
            path={current}
            size={size}
            kind={fileKind(current)}
            rawBase={rawBase}
            filesBase={filesBase}
            repo={repo}
            license={robot.hardwareLicense}
            mediaAllowed={robot.mediaAllowed}
            translation={translation}
            headingOffset={1}
          />
          {credits}
        </Container>
      </div>
    );
  }

  if (!isFolder(tree, current)) notFound();
  const listing = listFolder(tree, current);
  const readme = folderReadme(listing);
  const readmeTranslation = readme
    ? await getTranslation(robot, readme.path)
    : null;

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        {header}
        <ul
          aria-label="Files and folders"
          className="overflow-hidden rounded-card border border-border bg-panel"
        >
          {listing.folders.map((f) => (
            <li key={f.path} className="border-b border-border last:border-b-0">
              <Link
                href={`${filesBase}/${encodePath(f.path)}`}
                className="flex min-h-11 items-center gap-3 px-4 py-2 hover:bg-panel-2"
              >
                <span aria-hidden="true">📁</span>
                <span className="font-semibold">{f.name}</span>
                <span className="ml-auto text-[13px] text-muted">
                  {f.files} {f.files === 1 ? "file" : "files"}
                </span>
              </Link>
            </li>
          ))}
          {listing.files.map((f) => (
            <li key={f.path} className="border-b border-border last:border-b-0">
              <Link
                href={`${filesBase}/${encodePath(f.path)}`}
                className="flex min-h-11 items-center gap-3 px-4 py-2 hover:bg-panel-2"
              >
                <span aria-hidden="true">📄</span>
                <span className="min-w-0 truncate">{f.name}</span>
                {robot.executablePaths.has(f.path) && (
                  <span className="rounded-chip bg-warning-bg px-2 py-0.5 text-[12px] font-semibold text-warning">
                    program or script
                  </span>
                )}
                <span className="ml-auto flex-none text-[13px] text-muted">
                  {formatBytes(f.size)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {readme && (
          <section
            aria-labelledby="readme-title"
            className="flex flex-col gap-3 rounded-card border border-border p-5"
          >
            <h2 id="readme-title" className="font-mono text-[14px] text-muted">
              {readme.name}
            </h2>
            <FileView
              path={readme.path}
              size={readme.size}
              kind="markdown"
              rawBase={rawBase}
              filesBase={filesBase}
              repo={repo}
              license={robot.hardwareLicense}
              mediaAllowed={robot.mediaAllowed}
              translation={readmeTranslation}
              headingOffset={2}
            />
          </section>
        )}
        {credits}
      </Container>
    </div>
  );
}
