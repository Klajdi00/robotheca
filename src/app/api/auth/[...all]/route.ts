import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Better Auth: GitHub sign-in, callback (/api/auth/callback/github), session.
export const { GET, POST } = toNextJsHandler(auth);
