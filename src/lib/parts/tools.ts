// The tools "What can I build with my parts?" asks about. Robots list their
// tools as free text ("3D printer", "烙铁", "JLink or STLink (for firmware
// flashing)"); the ones below are read from that text. Tools marked optional
// by the creator are never required. Every other tool is shown as the
// creator wrote it, not matched.

export const TOOLS = [
  { id: "3d-printer", label: "3D printer", pattern: /3d\s*print|3d\s*打印/i },
  { id: "soldering-iron", label: "Soldering iron", pattern: /solder|烙铁|焊/i },
  { id: "multimeter", label: "Multimeter", pattern: /multimeter|万用表/i },
  {
    id: "oscilloscope",
    label: "Oscilloscope",
    pattern: /oscilloscope|示波器/i,
  },
  { id: "cnc", label: "CNC machine", pattern: /\bcnc\b|数控/i },
  {
    id: "laser-cutter",
    label: "Laser cutter",
    pattern: /laser\s*cut|激光切割/i,
  },
  {
    id: "programmer",
    label: "Microcontroller programmer (ST-Link, J-Link…)",
    pattern:
      /st-?link|j-?link|dap-?link|swd\s*programmer|stc\s*programmer|下载器|烧录器/i,
  },
] as const;

export type ToolId = (typeof TOOLS)[number]["id"];

const OPTIONAL = /optional|if using|if applicable|if needed|可选|选配/i;

export function isToolId(id: string): id is ToolId {
  return TOOLS.some((t) => t.id === id);
}

export function toolLabel(id: ToolId): string {
  return TOOLS.find((t) => t.id === id)!.label;
}

/**
 * A robot's tools: the ones it needs from the list above, and the rest as
 * the creator wrote them (optional ones included).
 */
export function robotTools(tools: string[]): {
  required: ToolId[];
  other: string[];
} {
  const required = new Set<ToolId>();
  const other: string[] = [];
  for (const text of tools) {
    const tool = TOOLS.find((t) => t.pattern.test(text));
    if (tool && !OPTIONAL.test(text)) required.add(tool.id);
    else other.push(text);
  }
  return { required: [...required], other };
}
