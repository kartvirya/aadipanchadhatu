import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

/**
 * @route GET /api/v1/products/[id]/variants/[variantId]
 * @desc Get specific variant details (customer-facing)
 * @access Public
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  try {
    const resolvedParams = await params;
    const { id: productId, variantId } = resolvedParams;

    // Get variant with product info
    const variant = await prisma.productVariant.findFirst({
      where: {
        id: variantId,
        productId,
      },
      select: {
        id: true,
        sku: true,
        name: true,
        price: true,
        discountedPrice: true,
        stockQuantity: true,
        attributes: true,
        isDefault: true,
        displayOrder: true,
        createdAt: true,
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            description: true,
            status: true,
          },
        },
      },
    });

    if (!variant) {
      return NextResponse.json(errorResponse('Variant not found'), { status: 404 });
    }

    if (variant.product.status !== 'published') {
      return NextResponse.json(errorResponse('Product not available'), { status: 404 });
    }

    return NextResponse.json(successResponse(variant));
  } catch (error: any) {
    console.error('Get variant details error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get variant details'), {
      status: 500,
    });
  }
}
