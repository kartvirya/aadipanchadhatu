import { PrismaClient } from "@prisma/client";

/**
 * Prisma is cached on `globalThis` in dev. After any `prisma/schema.prisma` change you must run
 * `npx prisma generate` and fully restart the Next dev server (stop the process, start again),
 * otherwise queries can fail with “Unknown field … on model Product” for new relations.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
