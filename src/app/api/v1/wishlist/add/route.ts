import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { addToWishlistSchema } from '@/lib/validations/wishlist.schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { ZodError } from 'zod';

/**
 * @route POST /api/v1/wishlist/add
 * @desc Add product to wishlist
 * @access Private
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const body = await req.json();
    const validated = addToWishlistSchema.parse(body);

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: validated.productId },
    });

    if (!product) {
      return NextResponse.json(errorResponse('Product not found'), { status: 404 });
    }

    // Check if already in wishlist
    const existing = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: session.user.id,
          productId: validated.productId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(errorResponse('Product already in wishlist'), { status: 400 });
    }

    // Add to wishlist
    const wishlistItem = await prisma.wishlistItem.create({
      data: {
        userId: session.user.id,
        productId: validated.productId,
      },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            description: true,
            price: true,
            discountedPrice: true,
            stockQuantity: true,
            images: true,
          },
        },
      },
    });

    return NextResponse.json(
      successResponse({
        message: 'Product added to wishlist',
        item: wishlistItem,
      }),
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return errorResponse('Validation failed', 400, error.errors);
    }

    console.error('Add to wishlist error:', error);
    return errorResponse(error.message || 'Failed to add to wishlist', 500);
  }
}
