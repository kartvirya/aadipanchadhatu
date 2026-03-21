import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { z } from 'zod';

const updatePromotionSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  discountType: z.enum(['percentage', 'fixed', 'bogo']).optional(),
  discountValue: z.number().min(0).optional(),
  imageUrl: z.string().url().optional(),
  linkUrl: z.string().url().optional(),
  buttonText: z.string().optional(),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional(),
  position: z.enum(['banner', 'sidebar', 'popup']).optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

/**
 * @route PUT /api/v1/admin/cms/promotions/[id]
 * @desc Update promotion
 * @access Private (Admin)
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const promotionId = resolvedParams.id;
    const body = await req.json();
    const validatedData = updatePromotionSchema.parse(body);

    const existingPromotion = await prisma.promotion.findUnique({
      where: { id: promotionId },
    });

    if (!existingPromotion) {
      return NextResponse.json(errorResponse('Promotion not found'), { status: 404 });
    }

    // Convert date strings to Date objects if provided
    const updateData: any = { ...validatedData };
    if (validatedData.startDate) {
      updateData.startDate = new Date(validatedData.startDate);
    }
    if (validatedData.endDate) {
      updateData.endDate = new Date(validatedData.endDate);
    }

    const promotion = await prisma.promotion.update({
      where: { id: promotionId },
      data: updateData,
    });

    return NextResponse.json(
      successResponse({
        promotion,
        message: 'Promotion updated successfully',
      })
    );
  } catch (error: any) {
    console.error('Update promotion error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to update promotion'), {
      status: 500,
    });
  }
}

/**
 * @route DELETE /api/v1/admin/cms/promotions/[id]
 * @desc Delete promotion
 * @access Private (Admin)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const promotionId = resolvedParams.id;

    const existingPromotion = await prisma.promotion.findUnique({
      where: { id: promotionId },
    });

    if (!existingPromotion) {
      return NextResponse.json(errorResponse('Promotion not found'), { status: 404 });
    }

    await prisma.promotion.delete({
      where: { id: promotionId },
    });

    return NextResponse.json(
      successResponse({
        message: 'Promotion deleted successfully',
      })
    );
  } catch (error: any) {
    console.error('Delete promotion error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to delete promotion'), {
      status: 500,
    });
  }
}