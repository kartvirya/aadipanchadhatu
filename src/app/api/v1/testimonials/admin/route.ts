import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { z } from "zod";

const testimonialSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  customerRole: z.string().optional(),
  customerImage: z.string().url().optional(),
  review: z.string().min(10, "Review must be at least 10 characters"),
  rating: z.number().min(1).max(5),
  displayOrder: z.number().default(1),
  isActive: z.boolean().default(true),
});

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().max(200).optional(),
  isActive: z.enum(["true", "false"]).optional(),
});

/**
 * @route GET /api/v1/testimonials/admin
 * @desc Get all testimonials for admin
 * @access Private (Admin)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user.role !== "admin" && session.user.role !== "staff")) {
      return errorResponse("Unauthorized access", 401);
    }

    const { searchParams } = new URL(request.url);
    const parsed = listQuerySchema.safeParse(
      Object.fromEntries(searchParams.entries())
    );
    if (!parsed.success) {
      return errorResponse("Invalid query parameters", 400);
    }
    const { page, limit, search, isActive } = parsed.data;

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { customerName: { contains: search, mode: "insensitive" } },
        { customerRole: { contains: search, mode: "insensitive" } },
        { review: { contains: search, mode: "insensitive" } },
      ];
    }

    if (isActive !== undefined) {
      where.isActive = isActive === "true";
    }

    const [testimonials, total] = await Promise.all([
      prisma.testimonial.findMany({
        where,
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
        take: limit,
        skip,
      }),
      prisma.testimonial.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return successResponse({
      testimonials,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error: unknown) {
    console.error("Get admin testimonials error:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch testimonials";
    return errorResponse(message, 500);
  }
}

/**
 * @route POST /api/v1/testimonials/admin
 * @desc Create new testimonial
 * @access Private (Admin)
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user.role !== "admin" && session.user.role !== "staff")) {
      return errorResponse("Unauthorized access", 401);
    }

    const body = await request.json();
    const validatedData = testimonialSchema.parse(body);

    const testimonial = await prisma.testimonial.create({
      data: {
        customerName: validatedData.customerName || "",
        customerRole: validatedData.customerRole || "",
        customerImage: validatedData.customerImage || null,
        review: validatedData.review || "",
        rating: validatedData.rating || 5,
        displayOrder: validatedData.displayOrder || 0,
        isActive: validatedData.isActive ?? true,
      },
    });

    return successResponse({
      message: "Testimonial created successfully",
      testimonial,
    });
  } catch (error: unknown) {
    console.error("Create testimonial error:", error);

    if (error instanceof z.ZodError) {
      return errorResponse("Validation failed", 400, error.errors);
    }

    const message = error instanceof Error ? error.message : "Failed to create testimonial";
    return errorResponse(message, 500);
  }
}
