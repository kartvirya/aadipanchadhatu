import { prisma } from "@/lib/db/client";

let cached: boolean | null = null;

/**
 * Returns true only when new inventory reservation columns exist in DB.
 * Keeps API/routes backward compatible before migrations are applied.
 */
export async function hasAdvancedInventoryColumns(): Promise<boolean> {
  if (cached !== null) return cached;
  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'products'
        AND column_name IN ('reserved_quantity', 'available_quantity')
      `
    )) as Array<{ column_name: string }>;

    cached = rows.length >= 2;
    return cached;
  } catch {
    cached = false;
    return false;
  }
}

