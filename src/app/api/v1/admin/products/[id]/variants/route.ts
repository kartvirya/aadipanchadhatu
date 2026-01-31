import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const createVariantSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  name: z.string().min(1, "Name is required"),
  attributes: z.record(z.string(), z.any()),
  price: z.number().positive("Price must be positive"),
  discountedPrice: z.number().positive().optional(),
  stockQuantity: z.number().int().min(0).default(0),
  isDefault: z.boolean().default(false),
});

const updateVariantSchema = createVariantSchema.partial();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== "admin" && session.user.role !== "staff")) {
      return errorResponse("Unauthorized", 401);
    }

    const { id } = await Promise.resolve(params);
    const variants = await prisma.productVariant.findMany({
      where: { productId: id },
      orderBy: { displayOrder: "asc" },
    });

    return successResponse(variants);
  } catch (error: any) {
    console.error("Error fetching variants:", error);
    return errorResponse(error.message || "Failed to fetch variants", 500);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== "admin" && session.user.role !== "staff")) {
      return errorResponse("Unauthorized", 401);
    }

    const { id } = await Promise.resolve(params);
    const body = await request.json();
    const validatedData = createVariantSchema.parse(body);

    // If this is set as default, unset other defaults
    if (validatedData.isDefault) {
      await prisma.productVariant.updateMany({
        where: { productId: id, isDefault: true },
        data: { isDefault: false },
      });
    }

    const variant = await prisma.productVariant.create({
      data: {
        productId: id,
        sku: validatedData.sku,
        name: validatedData.name,
        attributes: validatedData.attributes,
        price: validatedData.price,
        discountedPrice: validatedData.discountedPrice,
        stockQuantity: validatedData.stockQuantity,
        isDefault: validatedData.isDefault,
      },
    });

    return successResponse(variant, "Variant created successfully", 201);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Error creating variant:", error);
    return errorResponse(error.message || "Failed to create variant", 500);
  }
}
