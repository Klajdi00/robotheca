import { connection } from "next/server";
import { accountData } from "@/lib/account/data";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

// "Download my data": everything Robotheca stores about the signed-in
// person, as a JSON file.
export async function GET() {
  await connection();
  const session = await getSession();
  if (!session) {
    return new Response("Please sign in first.\n", {
      status: 401,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const data = await accountData(db, session.user.id);
  if (!data) return new Response("Account not found.\n", { status: 404 });
  const day = data.exportedAt.slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="robotheca-my-data-${day}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
