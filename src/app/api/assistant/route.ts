import { connection } from "next/server";
import { type AskResult, askAssistant } from "@/lib/assistant/ask";
import { assistantDeps } from "@/lib/assistant/deps";
import { assistantOpen } from "@/lib/assistant/flag";
import { assistantResponse } from "@/lib/assistant/response";
import { db } from "@/lib/db";
import { LlmError } from "@/lib/llm";
import { getEurRates } from "@/lib/money/rates";
import { publicRobots } from "@/lib/robots/visibility";
import { getSession, isAdmin } from "@/lib/session";

// The build assistant's one question (docs/AI_ASSISTANT.md §1.2): signed-in
// people only, while the assistant is open to them (ASSISTANT_ENABLED;
// admins only during the owner's test). JSON in: { question, robot? (slug) };
// out: src/lib/assistant/response.ts.

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  await connection();
  const session = await getSession();
  if (!session) return json({ status: "sign_in" }, 401);
  const admin = isAdmin(session.user);
  if (!assistantOpen(admin)) return json({ status: "closed" }, 404);

  let body: { question?: unknown; robot?: unknown };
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

  let result: AskResult;
  try {
    result = await askAssistant(
      db,
      { userId: session.user.id, robotId, question: body.question },
      {
        ...assistantDeps(),
        // A budget in euros, compared with costs in other currencies.
        rates: await getEurRates(),
        signal: request.signal,
      },
    );
  } catch (e) {
    if (!(e instanceof LlmError)) throw e;
    console.error("Assistant:", e.message);
    return json({ status: "failed" }, 503);
  }
  return json(
    assistantResponse(result, { robotPage: robotId !== null, admin }),
  );
}
