// Robotheca's fixed texts beside an answer (docs/AI_ASSISTANT.md §1.9),
// written by a person, never by the model. The legal notice under every
// licence answer: the owner's decision of 2026-10-23 (three models of the
// test forgot it). The three safety warnings: approved by the owner on
// 2026-10-23, with two additions (short circuits, eye protection).

export const LEGAL_NOTICE = "This is not legal advice.";

export type Warning = "battery" | "mains" | "soldering";

/** As approved by the owner (2026-10-23, §1.9). */
export const WARNINGS: Record<Warning, string> = {
  battery:
    "Lithium batteries can catch fire. Charge them only with a charger made for that battery, never unattended, on a surface that can't burn. Don't use a swollen or damaged battery. Never short-circuit the terminals. Follow the creator's and the battery maker's instructions.",
  mains:
    "Mains electricity can kill. Use a closed, certified power supply, and have a qualified person do any wiring on the mains side. Never work on a circuit that is plugged in.",
  soldering:
    "A soldering iron burns. Work in an airy place, use a stand, wear eye protection, and wash your hands after handling solder.",
};

/** Licences, selling, copying and sharing, in the languages guides use. */
const LICENCE =
  /licen[cs]|copyright|commercial|\bsell|\bsold\b|resell|\bkits?\b|redistribut|re-?use|\bblog\b|trademark|patent|attribution|\bcc[- ]by|\bgpl|non-?commercial|droit d'auteur|vendre|许可|授权|协议|商用|商业|出售|销售|转载|版权|ライセンス|販売|商用|라이선스|판매|상업/i;

const BATTERY =
  /lipo|li-?ion|lithium|18650|21700|batter|charg|锂|电池|充电|リチウム|バッテリー|電池|充電|배터리|충전|리튬/i;
const MAINS =
  /\bmains\b|\b(110|115|120|220|230|240)\s?v(ac)?\b|\bac input\b|\bpsu\b|power supply|wall socket|outlet|市电|交流|电源适配器|コンセント|商用電源|전원 공급|콘센트/i;
const SOLDERING = /solder|焊|はんだ|납땜/i;

/**
 * Whether the question is about a licence (selling, commercial use,
 * copying, the licence itself). The question alone decides: an answer
 * that happens to mention "licensing" gets no legal notice (the owner,
 * 2026-10-24).
 */
export function aboutLicence(question: string): boolean {
  return LICENCE.test(question);
}

/**
 * The warnings to show, from the words of the question, the answer and the
 * pieces it was built from (a battery or mains supply in the parts list
 * counts through its parts piece).
 */
export function warningsFor(texts: string[]): Warning[] {
  const all = texts.join("\n");
  return (
    [
      ["battery", BATTERY],
      ["mains", MAINS],
      ["soldering", SOLDERING],
    ] as const
  )
    .filter(([, words]) => words.test(all))
    .map(([warning]) => warning);
}

/**
 * The answer without a legal notice the model wrote itself, when
 * Robotheca adds its own below it (no notice said twice).
 */
export function withoutOwnLegalNotice(answer: string): string {
  return answer
    .replace(
      /\s*(?:\*+)?(?:this(?:\s+answer)?|it)\s+(?:is|does)\s+not\s+(?:constitute\s+)?legal\s+advice\.?(?:\*+)?/gi,
      "",
    )
    .trim();
}
