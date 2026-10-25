import type { AssistantResponse } from "./response";

// The assistant's server-sent events, as the chat reads them
// (src/app/api/assistant/route.ts): "data: {json}" blocks separated by a
// blank line, possibly cut anywhere by the network.

export type AssistantEvent =
  | { type: "text"; text: string }
  | { type: "reset" }
  | { type: "final"; response: AssistantResponse };

/** The whole events in `buffer`, and what is left for the next chunk. */
export function readEvents(buffer: string): {
  events: AssistantEvent[];
  rest: string;
} {
  const blocks = buffer.split(/\r?\n\r?\n/);
  const rest = blocks.pop() ?? "";
  const events: AssistantEvent[] = [];
  for (const block of blocks) {
    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");
    if (!data) continue;
    try {
      const event = JSON.parse(data) as AssistantEvent;
      if (
        event?.type === "text" ||
        event?.type === "reset" ||
        event?.type === "final"
      ) {
        events.push(event);
      }
    } catch {
      // Not an event of ours: left out.
    }
  }
  return { events, rest };
}
