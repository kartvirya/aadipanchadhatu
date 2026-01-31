import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

/**
 * @route GET /api/v1/products/[id]/variants
 * @desc Get all variants for a product (customer-facing)
 * @access Public
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const productId = resolvedParams.id;

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, title: true, status: true },
    });

    if (!product) {
      return NextResponse.json(errorResponse('Product not found'), { status: 404 });
    }

    if (product.status !== 'published') {
      return NextResponse.json(errorResponse('Product not available'), { status: 404 });
    }

    // Get all variants
    const variants = await prisma.productVariant.findMany({
      where: {
        productId,
        isActive: true,
      },
      select: {
        id: true,
        sku: true,
        name: true,
        price: true,
        compareAtPrice: true,
        stockQuantity: true,
        attributes: true,
        images: true,
        weight: true,
        dimensions: true,
        isActive: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return NextResponse.json(
      successResponse({
        product: {
          id: product.id,
          title: product.title,
        },
        variants,
        total: variants.length,
      })
    );
  } catch (error: any) {
    console.error('Get product variants error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get product variants'), {
      status: 500,
    });
  }
}
