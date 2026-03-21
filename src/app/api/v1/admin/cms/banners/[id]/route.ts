import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { z } from 'zod';

const updateBannerSchema = z.object({
  type: z.string().optional(),
  title: z.string().min(1).optional(),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  linkUrl: z.string().optional(),
  buttonText: z.string().optional(),
  position: z.enum(['left', 'center', 'right', 'main', 'side']).optional(),
  salePrice: z.string().optional(),
  originalPrice: z.string().optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

/**
 * @route PUT /api/v1/admin/cms/banners/[id]
 * @desc Update banner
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
      return unauthorizedResponse();
    }

    const bannerId = resolvedParams.id;
    const body = await req.json();
    const validatedData = updateBannerSchema.parse(body);

    const existingBanner = await prisma.banner.findUnique({
      where: { id: bannerId },
    });

    if (!existingBanner) {
      return errorResponse('Banner not found', 404);
    }

    // Convert date strings to Date objects if provided
    const updateData: any = { ...validatedData };
    if (validatedData.startDate) {
      updateData.startDate = new Date(validatedData.startDate);
    }
    if (validatedData.endDate) {
      updateData.endDate = new Date(validatedData.endDate);
    }

    const banner = await prisma.banner.update({
      where: { id: bannerId },
      data: updateData,
    });

    return successResponse({
      banner,
      message: 'Banner updated successfully',
    });
  } catch (error: any) {
    console.error('Update banner error:', error);
    return errorResponse(error.message || 'Failed to update banner', 500);
  }
}

/**
 * @route DELETE /api/v1/admin/cms/banners/[id]
 * @desc Delete banner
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
      return unauthorizedResponse();
    }

    const bannerId = resolvedParams.id;

    const existingBanner = await prisma.banner.findUnique({
      where: { id: bannerId },
    });

    if (!existingBanner) {
      return errorResponse('Banner not found', 404);
    }

    await prisma.banner.delete({
      where: { id: bannerId },
    });

    return successResponse({
      message: 'Banner deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete banner error:', error);
    return errorResponse(error.message || 'Failed to delete banner', 500);
  }
}