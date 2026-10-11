import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { requireTestDatabase } from "./test-database";

// Shared Prisma client. App code imports it through "@/lib/db" (server-only);
// scripts (seed, Better Auth CLI) import this file directly.

export function createPrismaClient(url = process.env.DATABASE_URL) {
  // Test mode (fixtures instead of GitHub and the LLM) never opens the
  // development database, whoever starts it.
  if (process.env.ROBOTHECA_TEST_MODE === "1") {
    requireTestDatabase(url, "Test mode (ROBOTHECA_TEST_MODE=1)");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

// One client per process; reused across hot reloads in development.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
