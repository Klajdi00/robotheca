import { Fragment, type ReactNode } from "react";
import { External, inlineLink } from "@/components/robots/page-ui";
import { licenceSentence } from "@/lib/guides/licence";
import { noteLabel } from "@/lib/guides/note-label";
import { decodeEntities } from "@/lib/guides/text";
import { shownLink } from "@/lib/links/affiliate";
import type { GuideSection, GuideSource, GuideStep } from "@/lib/guides/types";

// "Step by step" (docs/GUIDES_PLAN.md): Robotheca's steps, written from the
// creator's guide where its licence allows adaptations, published only
// after a person reviewed every difference. Each step links to its
// original lines at the pinned commit; the credit names the originals and
// their licence (a share-alike guide keeps it, and says so). Videos and
// pictures hosted elsewhere are links: nothing loads from another site.

const TOKEN =
  /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>"'`)\]]+)|`([^`\n]+)`/g;

// The creator's emphasis (the owner, 2026-11-05): **bold** or __bold__, and
// *emphasis* only around words ("7.5 hours per wheel * 6 wheels" stays).
const EMPHASIS =
  /\*\*([^*\n]+?)\*\*|__([^_\n]+?)__|(?<![\w*])\*(?![\s*])([^*\n]*?[^\s*])\*(?![\w*])/g;

/** Plain words of a sentence: HTML codes as their characters, emphasis shown. */
function Plain({ text }: { text: string }) {
  const decoded = decodeEntities(text);
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of decoded.matchAll(EMPHASIS)) {
    const at = m.index ?? 0;
    if (at > last) parts.push(decoded.slice(last, at));
    parts.push(
      m[3] !== undefined ? (
        <em key={at}>{m[3]}</em>
      ) : (
        <strong key={at}>{m[1] ?? m[2]}</strong>
      ),
    );
    last = at + m[0].length;
  }
  if (last < decoded.length) parts.push(decoded.slice(last));
  return <>{parts}</>;
}

/**
 * A link as Robotheca shows shop links (src/lib/links/affiliate.ts, the
 * owner, 2026-11-06): tracking that pays no one comes off; a creator's own
 * code stays; Robotheca's code is never added in a guide.
 */
const cleanHref = (href: string) => shownLink(href, []).href;

/** A sentence of the steps: its links and `code` made real, nothing else. */
export function LinkedText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last)
      parts.push(<Plain key={`p${last}`} text={text.slice(last, at)} />);
    if (m[1] && m[2]) {
      parts.push(
        <External key={at} href={cleanHref(m[2])} className={inlineLink}>
          {m[1]}
        </External>,
      );
    } else if (m[3]) {
      // A sentence's full stop or comma is not part of the address.
      const url = m[3].replace(/[.,;:!?]+$/, "");
      parts.push(
        <External
          key={at}
          href={cleanHref(url)}
          className={`${inlineLink} break-all`}
        >
          {url}
        </External>,
      );
      if (url.length < m[3].length) parts.push(m[3].slice(url.length));
    } else if (m[4]) {
      parts.push(
        <code
          key={at}
          className="rounded bg-panel-2 px-1 font-mono text-[0.9em]"
        >
          {m[4]}
        </code>,
      );
    }
    last = at + m[0].length;
  }
  if (last < text.length)
    parts.push(<Plain key={`p${last}`} text={text.slice(last)} />);
  return <>{parts}</>;
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};
const isVideo = (url: string) => /\.(mp4|webm|mov)(?:[?#]|$)/i.test(url);
const label = "text-[13px] font-semibold text-muted";
const pre =
  "relative overflow-x-auto rounded-card border border-border bg-panel-2 p-3 font-mono text-[13px] leading-relaxed whitespace-pre";

function Step({
  step,
  number,
  section,
}: {
  step: GuideStep;
  number: number;
  section: GuideSection;
}) {
  return (
    <li
      id={`guide-step-${number}`}
      className="scroll-mt-4 border-t border-border py-5"
    >
      <h4 className="text-[18px] leading-snug font-bold">
        <span className="text-link">{number}.</span>{" "}
        {decodeEntities(step.title)}
      </h4>
      {step.time && (
        <p className="mt-1 text-[14px] text-muted">Time: {step.time}</p>
      )}
      {step.needs.length > 0 && (
        <div className="mt-3">
          <p className={label}>You need</p>
          <ul className="mt-1 list-disc pl-5 text-[15px] leading-relaxed">
            {step.needs.map((n, i) => (
              <li key={i}>
                <LinkedText text={n} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {step.actions.length > 0 && (
        <ol
          className={
            // Lines with the creator's own numbers ("1. 4x: JST female…",
            // which "connects to (2)" refers to) show those, not ours.
            step.actions.some((a) => /^\d+\.\s/.test(a))
              ? "mt-3 list-none text-[15px] leading-relaxed"
              : "mt-3 list-decimal pl-5 text-[15px] leading-relaxed marker:font-semibold"
          }
        >
          {step.actions.map((a, i) => (
            <li key={i} className="py-0.5">
              <LinkedText text={a} />
            </li>
          ))}
        </ol>
      )}
      {step.tables.map((t, i) => (
        <div key={i} className="mt-3">
          {t.caption && <p className={label}>{t.caption}</p>}
          {/* Focusable: a box that scrolls is reached with the keyboard too. */}
          <div tabIndex={0} className="relative mt-1 overflow-x-auto">
            <table className="min-w-[320px] border-collapse text-[14px]">
              <thead>
                <tr>
                  {t.header.map((h, j) => (
                    <th
                      key={j}
                      scope="col"
                      className="border-b-2 border-text px-3 py-1.5 text-left font-bold"
                    >
                      {decodeEntities(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((row, j) => (
                  <tr key={j}>
                    {row.map((cell, k) => (
                      <td
                        key={k}
                        className="border-b border-border px-3 py-1.5"
                      >
                        <LinkedText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      {step.commands.map((c, i) => (
        <div key={i} className="mt-3">
          {c.label && <p className={label}>{c.label}</p>}
          <pre tabIndex={0} className={`mt-1 ${pre}`}>
            <code>{c.code}</code>
          </pre>
        </div>
      ))}
      {step.expected.map((e, i) => (
        <div key={i} className="mt-3">
          <p className={label}>{e.label || "Example output"}</p>
          <pre tabIndex={0} className={`mt-1 ${pre} text-muted`}>
            <code>{e.text}</code>
          </pre>
        </div>
      ))}
      {step.warnings.map((w, i) => {
        const note = noteLabel(w);
        return (
          <p
            key={i}
            role="note"
            className="mt-3 border-l-2 border-warning py-1 pl-3 text-[15px] leading-snug"
          >
            <span className="font-semibold">{note.label}: </span>
            <LinkedText text={note.text} />
          </p>
        );
      })}
      {step.media.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
          {step.media.map((m, i) => (
            <li key={m}>
              <External href={m} className={inlineLink}>
                {step.captions?.[i] ||
                  `${isVideo(m) ? "Video" : "Picture"}${hostOf(m) ? ` on ${hostOf(m)}` : ""}`}
              </External>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-[13px] text-muted">
        In the original:{" "}
        <External href={section.link} className={inlineLink}>
          {decodeEntities(section.heading)}
        </External>
      </p>
    </li>
  );
}

/** The steps of some sections, numbered from `start`. */
export function StepList({
  sections,
  start = 1,
}: {
  sections: GuideSection[];
  start?: number;
}) {
  let n = start - 1;
  return (
    <ol aria-label="Steps" className="max-w-[820px] list-none">
      {sections.map((section, s) => (
        <Fragment key={s}>
          {section.steps.map((step, i) => {
            n++;
            return (
              <Step
                key={`${s}-${i}`}
                step={step}
                number={n}
                section={section}
              />
            );
          })}
        </Fragment>
      ))}
    </ol>
  );
}

const short = (sha: string) => sha.slice(0, 7);

/** Who wrote the originals, their licence, and what Robotheca changed. */
export function GuideCredit({
  sources,
  licence,
  shareAlike,
  publishedAt,
}: {
  sources: GuideSource[];
  licence: string;
  shareAlike: boolean;
  publishedAt: Date | null;
}) {
  const day = publishedAt
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(publishedAt)
    : null;
  return (
    <div className="rounded-card border border-border bg-panel p-4 text-[14px] leading-relaxed text-text-2">
      <p>
        Adapted by Robotheca from the build{" "}
        {sources.length === 1 ? "guide" : "guides"} of{" "}
        {sources.map((s, i) => (
          <Fragment key={`${s.repo}/${s.path}`}>
            {i > 0 && (i === sources.length - 1 ? " and " : ", ")}
            <External
              href={`https://github.com/${s.repo}/blob/${s.sha}/${s.path}`}
              className={inlineLink}
            >
              {s.repo.split("/")[0]}
            </External>{" "}
            ({s.path}, commit {short(s.sha)})
          </Fragment>
        ))}
        : rewritten into steps, each linked to its original. Changes may contain
        mistakes: the original is the reference.
      </p>
      <p className="mt-1 font-semibold text-text">
        {licenceSentence(licence, shareAlike)}
      </p>
      {day && (
        <p className="mt-1">
          A person reviewed every difference from the original before it was
          published, on {day}.
        </p>
      )}
    </div>
  );
}
