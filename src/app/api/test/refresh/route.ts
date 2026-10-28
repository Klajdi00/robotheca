import { revalidatePath } from "next/cache";
import { testMode } from "@/lib/test-mode";

// Browser tests only (ROBOTHECA_TEST_MODE=1): robot and software pages are
// ready copies kept 5 minutes (the owner's capacity fix 3, 2026-10-28),
// and the site's own actions make them again when they change something.
// Tests change rows with SQL instead, so they ask here for every copy to be
// made again. Anywhere else this address does not exist.

export async function POST() {
  if (!testMode()) return new Response("Not found", { status: 404 });
  revalidatePath("/", "layout");
  return Response.json({ refreshed: true });
}
