import { LANGUAGE_NAMES, type SourceLanguage } from "@/lib/robots/guide";
import type { TranslationCredit } from "@/lib/robots/translation-credit";

// The line above every translated guide (docs/PLAN.md Phase 7): machine
// translation, from which original, under which license.

export function languageName(code: string): string {
  return LANGUAGE_NAMES[code as SourceLanguage] ?? "another language";
}

const link =
  "text-link underline decoration-1 underline-offset-4 hover:text-link-hover";

function External({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function TranslationNote({
  fromLanguage,
  credit,
}: {
  fromLanguage: string;
  credit: TranslationCredit;
}) {
  return (
    <p
      role="note"
      className="rounded-card bg-panel-2 px-3 py-2 text-[13px] leading-snug text-text-2"
    >
      Machine-translated by Robotheca from the{" "}
      <External href={credit.originalUrl}>
        {`original in ${languageName(fromLanguage)}`}
      </External>
      . License:{" "}
      {credit.licenses.map((l, i) => (
        <span key={l.id}>
          {i > 0 && " and "}
          {l.id === "NONE" ? (
            "none, all rights reserved by the creator"
          ) : l.url ? (
            <External href={l.url}>{l.name ?? l.id}</External>
          ) : (
            (l.name ?? l.id)
          )}
        </span>
      ))}
      {credit.permissionBy &&
        `; translated with the permission of @${credit.permissionBy}`}
      .
      {!credit.reuseAllowed &&
        " The translation is here so you can read the guide and build the robot; ask the creator before reusing it."}
    </p>
  );
}

/** Above a section left in the original language. */
export function UntranslatedSectionNote({
  originalUrl,
}: {
  originalUrl: string;
}) {
  return (
    <p
      role="note"
      className="rounded-card border border-dashed border-border-strong px-3 py-2 text-[13px] text-text-2"
    >
      This section couldn&apos;t be translated automatically.{" "}
      <External href={originalUrl}>Read the original</External>
    </p>
  );
}
