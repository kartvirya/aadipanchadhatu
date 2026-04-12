import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/utils";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import {
  CSV_IMPORT_TEMPLATE,
  importProductsFromCsvText,
} from "@/lib/services/product-import.service";

async function ensureProductColumns() {
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "public"."products"
    ADD COLUMN IF NOT EXISTS "reserved_quantity" INTEGER NOT NULL DEFAULT 0
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "public"."products"
    ADD COLUMN IF NOT EXISTS "available_quantity" INTEGER NOT NULL DEFAULT 0
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "public"."products"
    ADD COLUMN IF NOT EXISTS "free_shipping" BOOLEAN NOT NULL DEFAULT false
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "public"."products"
    ADD COLUMN IF NOT EXISTS "variant_group_key" TEXT
  `);
  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "products_variant_group_key_idx"
    ON "public"."products" ("variant_group_key")
  `);
}

export async function GET() {
  try {
    await requireAdmin();
    return new NextResponse(CSV_IMPORT_TEMPLATE, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="products-import-template.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    return errorResponse(error.message || "Failed to download template", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin();
    await ensureProductColumns();

    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return errorResponse("Missing file field \"file\" (CSV upload).", 400);
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      return errorResponse("Please upload a .csv file.", 400);
    }

    const text = await file.text();
    if (!text.trim()) {
      return errorResponse("CSV file is empty.", 400);
    }

    const result = await importProductsFromCsvText(text, user.id);

    return successResponse(
      {
        created: result.created,
        errors: result.errors,
        createdCount: result.created.length,
        errorCount: result.errors.length,
      },
      "Import finished",
      200
    );
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return errorResponse("Unauthorized", 401);
    }
    console.error("CSV import error:", error);
    return errorResponse(error.message || "Import failed", 500);
  }
}
