import type { PrismaClient } from "@prisma/client";

/** True when Prisma can connect (DATABASE_URL set and DB reachable). */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Load CMS data from Prisma with graceful fallback when the database is
 * unavailable (missing DATABASE_URL, connection refused, etc.).
 */
export async function safeCmsLoad<T>(
  loader: (prisma: PrismaClient) => Promise<T>,
  prisma: PrismaClient,
  fallback: T
): Promise<T> {
  if (!isDatabaseConfigured()) {
    return fallback;
  }

  try {
    return await loader(prisma);
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[cms] Database unavailable, using static fallback:", error);
    }
    return fallback;
  }
}
