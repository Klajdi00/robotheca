// How the chat lays out an answer's text (the owner, 2026-10-25): short
// paragraphs, numbered or bulleted steps, **bold** names, and each
// "General tip:" paragraph apart, in its own box, so general knowledge is
// never read as the robot's documents. Plain text in, plain data out: the
// page renders it as text, never as HTML.

export type Inline = { text: string; bold: boolean };

export type Block =
  | { type: "text"; lines: Inline[][] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "tip"; label: string; blocks: Block[] };

/** "General tip:" as the model may write it in the visitor's language. */
const TIP =
  /^\s*(?:\*\*)?\s*(General tip|Conseil général|Astuce générale|Conseil|一般提示|通用提示|小提示|一般的なヒント|ヒント|일반 팁|팁)\s*[:：]\s*(?:\*\*)?\s*/i;
const BULLET = /^\s*[-*•]\s+/;
const NUMBERED = /^\s*\d{1,2}[.)]\s+/;

/** "**LibreRover** costs €17": bold where the model marked it. */
export function inline(text: string): Inline[] {
  const out: Inline[] = [];
  const parts = text.split(/\*\*(.+?)\*\*/g);
  parts.forEach((part, i) => {
    // Stray markers (an unclosed "**") are left out.
    const clean = part.replace(/\*\*/g, "");
    if (clean) out.push({ text: clean, bold: i % 2 === 1 });
  });
  return out;
}

function plainBlocks(paragraph: string): Block[] {
  const blocks: Block[] = [];
  for (const line of paragraph.split("\n")) {
    if (!line.trim()) continue;
    const ordered = NUMBERED.test(line);
    if (ordered || BULLET.test(line)) {
      const item = inline(line.replace(ordered ? NUMBERED : BULLET, ""));
      const last = blocks.at(-1);
      if (last?.type === "list" && last.ordered === ordered) {
        last.items.push(item);
      } else {
        blocks.push({ type: "list", ordered, items: [item] });
      }
      continue;
    }
    const last = blocks.at(-1);
    if (last?.type === "text") last.lines.push(inline(line.trim()));
    else blocks.push({ type: "text", lines: [inline(line.trim())] });
  }
  return blocks;
}

/** The answer's paragraphs, lists and general tips, in order. */
export function answerBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const paragraph of text.split(/\n\s*\n/)) {
    const tip = TIP.exec(paragraph);
    if (tip) {
      blocks.push({
        type: "tip",
        label: tip[1],
        blocks: plainBlocks(paragraph.slice(tip[0].length)),
      });
      continue;
    }
    blocks.push(...plainBlocks(paragraph));
  }
  return blocks;
}
