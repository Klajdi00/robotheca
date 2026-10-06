import { LANGUAGE_NAMES, type SourceLanguage } from "@/lib/robots/guide";

// Says that a guide was translated by machine, from which language, and
// whether some parts were left in the original (docs/PLAN.md Phase 7).

export function languageName(code: string): string {
  return LANGUAGE_NAMES[code as SourceLanguage] ?? "another language";
}

export function TranslationNote({
  fromLanguage,
  untranslated,
}: {
  fromLanguage: string;
  untranslated: number;
}) {
  const language = languageName(fromLanguage);
  return (
    <p
      role="note"
      className="rounded-card bg-panel-2 px-3 py-2 text-[13px] leading-snug text-text-2"
    >
      Translated from {language} by Robotheca with a machine translation model
      (Mistral AI). It may contain mistakes: the original is the reference.
      {untranslated > 0 &&
        ` ${untranslated === 1 ? "One part is" : `${untranslated} parts are`} still in ${language}: the translation did not pass our checks.`}
    </p>
  );
}
