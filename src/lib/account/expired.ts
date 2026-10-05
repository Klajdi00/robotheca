import type { PrismaClient } from "@/generated/prisma/client";

// Expired sessions (with their IP address and browser name) and expired
// sign-in states are deleted: the privacy page says a session's record goes
// when it ends. The worker runs this every hour.
export async function deleteExpired(db: PrismaClient, now = new Date()) {
  const [sessions, verifications] = await Promise.all([
    db.session.deleteMany({ where: { expiresAt: { lt: now } } }),
    db.verification.deleteMany({ where: { expiresAt: { lt: now } } }),
  ]);
  return { sessions: sessions.count, verifications: verifications.count };
}
