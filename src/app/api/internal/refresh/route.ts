import { revalidatePath } from "next/cache";
import {
  readRefresh,
  SIGNATURE_HEADER,
  signatureValid,
} from "@/lib/cache/peers";

// Another web process asks this one to make a ready copy again, after one
// of the site's actions changed it (src/lib/cache/peers.ts, the owner's
// capacity fix 5, 2026-10-28). Signed messages only; Caddy answers 404 to
// this address from outside (deploy/Caddyfile).

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 1000) return new Response(null, { status: 413 });
  const signature = request.headers.get(SIGNATURE_HEADER);
  if (!signatureValid(body, signature, process.env.BETTER_AUTH_SECRET)) {
    return new Response(null, { status: 403 });
  }
  const refresh = readRefresh(body);
  if (!refresh) return new Response(null, { status: 400 });
  revalidatePath(refresh.path, refresh.type);
  return new Response(null, { status: 204 });
}
