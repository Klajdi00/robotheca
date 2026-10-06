"use client";

import { UntranslatedSectionNote } from "@/components/robots/translation-note";
import type { TranslatedSection } from "@/lib/describe/translate";
import { type MarkdownContext, RepoMarkdown } from "./markdown";

// A guide translated section by section (Phase 7): each section rendered on
// its own; a section left in the original says so. Link definitions
// ("[1]: https://…") may sit in another section: every section gets them.

const DEFINITION = /^ {0,3}\[[^\]]+\]:\s*\S.*$/gm;

export function TranslatedDocument({
  sections,
  text,
  context,
  headingOffset,
  originalUrl,
}: {
  sections: TranslatedSection[] | null;
  /** Translations made before sections: the whole text. */
  text: string;
  context: MarkdownContext;
  headingOffset: number;
  originalUrl: string;
}) {
  if (!sections) {
    return (
      <RepoMarkdown
        text={text}
        context={context}
        headingOffset={headingOffset}
      />
    );
  }
  const definitions = sections
    .flatMap((s) => s.text.match(DEFINITION) ?? [])
    .join("\n");
  return (
    <div className="flex flex-col gap-4">
      {sections.map((section, i) =>
        section.text.trim() ? (
          <div key={i} className="flex flex-col gap-2">
            {!section.translated && (
              <UntranslatedSectionNote originalUrl={originalUrl} />
            )}
            <RepoMarkdown
              text={
                definitions ? `${section.text}\n\n${definitions}` : section.text
              }
              context={context}
              headingOffset={headingOffset}
            />
          </div>
        ) : null,
      )}
    </div>
  );
}
