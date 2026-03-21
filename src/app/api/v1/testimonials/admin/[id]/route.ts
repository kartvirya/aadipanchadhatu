import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { z } from 'zod';

const testimonialUpdateSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required').optional(),
  customerRole: z.string().optional(),
  customerImage: z.string().url().optional(),
  review: z.string().min(10, 'Review must be at least 10 characters').optional(),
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
    
    if (!session?.user || (session.user.role !== 'admin' && session.user.role !== 'staff')) {
      return NextResponse.json(
        errorResponse('Unauthorized access'),
        { status: 401 }
      );
    }

    const testimonialId = resolvedParams.id;
    const body = await request.json();
    const validatedData = testimonialUpdateSchema.parse(body);

    // Check if testimonial exists
    const existingTestimonial = await prisma.testimonial.findUnique({
      where: { id: testimonialId },
    });

    if (!existingTestimonial) {
      return NextResponse.json(
        errorResponse('Testimonial not found'),
        { status: 404 }
      );
    }

    const testimonial = await prisma.testimonial.update({
      where: { id: testimonialId },
      data: validatedData,
    });

    return NextResponse.json(
      successResponse({
        message: 'Testimonial updated successfully',
        testimonial,
      })
    );
  } catch (error: any) {
    console.error('Update testimonial error:', error);
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        errorResponse('Validation failed', error.errors),
        { status: 400 }
      );
    }

    return NextResponse.json(
      errorResponse(error.message || 'Failed to update testimonial'),
      { status: 500 }
    );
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
    
    if (!session?.user || (session.user.role !== 'admin' && session.user.role !== 'staff')) {
      return NextResponse.json(
        errorResponse('Unauthorized access'),
        { status: 401 }
      );
    }

    const testimonialId = resolvedParams.id;

    // Check if testimonial exists
    const existingTestimonial = await prisma.testimonial.findUnique({
      where: { id: testimonialId },
    });

    if (!existingTestimonial) {
      return NextResponse.json(
        errorResponse('Testimonial not found'),
        { status: 404 }
      );
    }

    await prisma.testimonial.delete({
      where: { id: testimonialId },
    });

    return NextResponse.json(
      successResponse({
        message: 'Testimonial deleted successfully',
      })
    );
  } catch (error: any) {
    console.error('Delete testimonial error:', error);
    return NextResponse.json(
      errorResponse(error.message || 'Failed to delete testimonial'),
      { status: 500 }
    );
  }
}