import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { z } from "zod";

const testimonialUpdateSchema = z.object({
  customerName: z.string().min(1, "Customer name is required").optional(),
  customerRole: z.string().optional(),
  customerImage: z.string().url().optional(),
  review: z.string().min(10, "Review must be at least 10 characters").optional(),
  rating: z.number().min(1).max(5).optional(),
  displayOrder: z.number().optional(),
  isActive: z.boolean().optional(),
});

/**
 * @route PUT /api/v1/testimonials/admin/[id]
 * @desc Update testimonial
 * @access Private (Admin)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user.role !== "admin" && session.user.role !== "staff")) {
      return errorResponse("Unauthorized access", 401);
    }

    const testimonialId = resolvedParams.id;
    const body = await request.json();
    const validatedData = testimonialUpdateSchema.parse(body);

    const existingTestimonial = await prisma.testimonial.findUnique({
      where: { id: testimonialId },
    });

    if (!existingTestimonial) {
      return errorResponse("Testimonial not found", 404);
    }

    const testimonial = await prisma.testimonial.update({
      where: { id: testimonialId },
      data: validatedData,
    });

    return successResponse({
      message: "Testimonial updated successfully",
      testimonial,
    });
  } catch (error: unknown) {
    console.error("Update testimonial error:", error);

    if (error instanceof z.ZodError) {
      return errorResponse("Validation failed", 400, error.errors);
    }

    const message = error instanceof Error ? error.message : "Failed to update testimonial";
    return errorResponse(message, 500);
  }
}

/**
 * @route DELETE /api/v1/testimonials/admin/[id]
 * @desc Delete testimonial
 * @access Private (Admin)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user.role !== "admin" && session.user.role !== "staff")) {
      return errorResponse("Unauthorized access", 401);
    }

    const testimonialId = resolvedParams.id;

    const existingTestimonial = await prisma.testimonial.findUnique({
      where: { id: testimonialId },
    });

    if (!existingTestimonial) {
      return errorResponse("Testimonial not found", 404);
    }

    await prisma.testimonial.delete({
      where: { id: testimonialId },
    });

    return successResponse({
      message: "Testimonial deleted successfully",
    });
  } catch (error: unknown) {
    console.error("Delete testimonial error:", error);
    const message = error instanceof Error ? error.message : "Failed to delete testimonial";
    return errorResponse(message, 500);
  }
}
