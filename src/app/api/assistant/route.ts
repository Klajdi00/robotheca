import { connection } from "next/server";
import { askAssistant } from "@/lib/assistant/ask";
import { cleanHistory } from "@/lib/assistant/chat";
import { assistantDeps } from "@/lib/assistant/deps";
import { assistantOpen } from "@/lib/assistant/flag";
import { assistantResponse } from "@/lib/assistant/response";
import { db } from "@/lib/db";
import { LlmError } from "@/lib/llm";
import { getEurRates } from "@/lib/money/rates";
import { publicRobots } from "@/lib/robots/visibility";
import { getSession, isAdmin } from "@/lib/session";

// The build assistant's one question in a conversation (docs/
// AI_ASSISTANT.md §1.2, §1.16): signed-in people only, while the assistant
// is open to them (ASSISTANT_ENABLED; admins only during the owner's test).
// JSON in: { question, robot? (slug), history? ([{ question, answer }], the
// last exchanges of the same chat) }. Out: server-sent events, so the
// answer shows as it is written: { type: "text", text } for each checked
// piece, { type: "reset" } when a model failed and the next one starts
// again, then { type: "final", response } (src/lib/assistant/response.ts).

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  await connection();
  const session = await getSession();
  if (!session) return json({ status: "sign_in" }, 401);
  const admin = isAdmin(session.user);
  if (!assistantOpen(admin)) return json({ status: "closed" }, 404);

  let body: { question?: unknown; robot?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ status: "empty" }, 400);
  }
  if (typeof body.question !== "string") return json({ status: "empty" }, 400);
  let robotId: string | null = null;
  if (typeof body.robot === "string") {
    const robot = await db.robot.findFirst({
      where: publicRobots({ slug: body.robot }),
      select: { id: true },
    });
    if (!robot) return json({ status: "closed" }, 404);
    robotId = robot.id;
  }
  const question = body.question;
  const history = cleanHistory(body.history);
  const rates = await getEurRates();
  const userId = session.user.id;

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`),
          );
        } catch {
          // The visitor left: nothing to send to.
        }
      };
      try {
        const result = await askAssistant(
          db,
          { userId, robotId, question, history },
          {
            ...assistantDeps(),
            // A budget in euros, compared with costs in other currencies.
            rates,
            onText: (text) => send({ type: "text", text }),
            onReset: () => send({ type: "reset" }),
            signal: request.signal,
          },
        );
        send({
          type: "final",
          response: assistantResponse(result, {
            robotPage: robotId !== null,
            admin,
          }),
        });
      } catch (e) {
        if (!(e instanceof LlmError) && !request.signal.aborted) {
          console.error("Assistant:", e);
        }
        send({ type: "final", response: { status: "failed" } });
      } finally {
        try {
          controller.close();
        } catch {
          // Already closed: the visitor left.
        }
      }
    },
  });
  return new Response(stream, {
    headers: {
      // Server-sent events: Caddy passes them on at once; no-transform
      // keeps a proxy from holding them back to compress them.
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
