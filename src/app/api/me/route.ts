import { assistantOpen } from "@/lib/assistant/flag";
import { getUser, isAdmin } from "@/lib/session";
import { authLive } from "@/lib/site";

// Who is signed in, for the header and the assistant's button (the
// owner's capacity fix 3, 2026-10-28): pages no longer read the session
// while they are rendered, so the same ready copy serves every visitor,
// and the browser asks here once per page. Never kept by a cache.

export interface Me {
  user: {
    name: string;
    login: string | null;
    image: string | null;
    githubId: string | null;
  } | null;
  admin: boolean;
  /** The assistant's mascot button is shown (ASSISTANT_ENABLED). */
  assistant: boolean;
}

export async function GET() {
  const user = authLive ? await getUser() : null;
  const admin = isAdmin(user);
  const me: Me = {
    user: user && {
      name: user.name,
      login: user.login ?? null,
      image: user.image ?? null,
      githubId: user.githubId ?? null,
    },
    admin,
    assistant: assistantOpen(admin),
  };
  return Response.json(me, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
