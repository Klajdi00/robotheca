import { RepoMarkdown } from "@/components/robots/files/markdown";
import { External, inlineLink } from "@/components/robots/page-ui";
import type { StoredReadme } from "@/lib/software/readme";

// The creator's README on a software or AI model page (layouts step 5; the
// owner's decision of 2026-11-04): copied as written, credited with its
// licence, its creator, a link to the original and the commit, under
// Robotheca's own summary. Its pictures and links go straight to GitHub at
// that commit; nothing is re-hosted. Closed at first, so the page stays
// short; the text is in the page either way (search engines, no
// JavaScript).

export function CreatorReadme({
  readme,
  repo,
  creator,
  licence,
  licenceHref,
}: {
  readme: StoredReadme;
  /** "owner/name" on GitHub. */
  repo: string;
  creator: string;
  licence: string;
  licenceHref: string | null;
}) {
  const original = `https://github.com/${repo}/blob/${readme.commit}/${readme.path}`;
  return (
    <div className="mt-2">
      <p className="text-[14px] leading-normal text-text-2">
        The creator&apos;s own README, copied as written: {readme.path} by{" "}
        {creator}, at commit{" "}
        <span className="font-mono">{readme.commit.slice(0, 7)}</span>, under{" "}
        {licenceHref ? (
          <External href={licenceHref} className={inlineLink}>
            {licence}
          </External>
        ) : (
          licence
        )}
        .{" "}
        <External href={original} className={inlineLink}>
          The original on GitHub
        </External>
        .
      </p>
      <details className="mt-3 rounded-card border border-border bg-panel">
        <summary className="flex min-h-11 cursor-pointer items-center px-4 text-[15px] font-semibold">
          Read the README here
        </summary>
        <div className="border-t border-border px-4 py-3">
          <RepoMarkdown
            text={readme.text}
            headingOffset={3}
            context={{
              path: readme.path,
              rawBase: `https://raw.githubusercontent.com/${repo}/${readme.commit}`,
              filesBase: `https://github.com/${repo}/blob/${readme.commit}`,
              direct: true,
              filesOnGitHub: true,
            }}
          />
        </div>
      </details>
    </div>
  );
}
