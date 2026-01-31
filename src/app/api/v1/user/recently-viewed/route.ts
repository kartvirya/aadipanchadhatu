import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';

/**
 * @route POST /api/v1/user/recently-viewed
 * @desc Track recently viewed product
 * @access Private/Public (Guests can use session)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();

    if (!body.productId) {
      return NextResponse.json(errorResponse('Product ID is required'), { status: 400 });
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: body.productId },
    });

    if (!product) {
      return NextResponse.json(errorResponse('Product not found'), { status: 404 });
    }

    // Get userId or sessionId from cookies/headers
    let userId = session?.user?.id;
    let sessionId = req.cookies.get('sessionId')?.value;

    if (!userId && !sessionId) {
      // Generate a new session ID for guests
      sessionId = `guest_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    }

    // Check if already viewed recently (within last 24 hours)
    const existingView = await prisma.recentlyViewed.findFirst({
      where: {
        productId: body.productId,
        ...(userId ? { userId } : { sessionId }),
        viewedAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
    });

    if (existingView) {
      // Update viewedAt timestamp
      await prisma.recentlyViewed.update({
        where: { id: existingView.id },
        data: { viewedAt: new Date() },
      });
    } else {
      // Create new view record
      await prisma.recentlyViewed.create({
        data: {
          productId: body.productId,
          userId,
          sessionId,
          viewedAt: new Date(),
        },
      });
    }

    // Clean up old views (keep only last 20)
    const allViews = await prisma.recentlyViewed.findMany({
      where: userId ? { userId } : { sessionId },
      orderBy: { viewedAt: 'desc' },
      skip: 20,
    });

    if (allViews.length > 0) {
      await prisma.recentlyViewed.deleteMany({
        where: {
          id: {
            in: allViews.map((v) => v.id),
          },
        },
      });
    }

    const response = NextResponse.json(
      successResponse({
        message: 'Product view tracked successfully',
      })
    );

    // Set session cookie for guests
    if (!userId && sessionId) {
      response.cookies.set('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    return response;
  } catch (error: any) {
    console.error('Track recently viewed error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to track product view'), {
      status: 500,
    });
  }
}

/**
 * @route GET /api/v1/user/recently-viewed
 * @desc Get recently viewed products
 * @access Private/Public
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    const sessionId = req.cookies.get('sessionId')?.value;

    if (!userId && !sessionId) {
      return NextResponse.json(
        successResponse({
          products: [],
          total: 0,
        })
      );
    }

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '20');

    const recentlyViewed = await prisma.recentlyViewed.findMany({
      where: userId ? { userId } : { sessionId },
      orderBy: { viewedAt: 'desc' },
      take: limit,
      include: {
        product: {
          include: {
            images: {
              take: 1,
            },
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    const products = recentlyViewed.map((view) => ({
      ...view.product,
      viewedAt: view.viewedAt,
    }));

    return NextResponse.json(
      successResponse({
        products,
        total: products.length,
      })
    );
  } catch (error: any) {
    console.error('Get recently viewed error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get recently viewed products'), {
      status: 500,
    });
  }
}

/**
 * @route DELETE /api/v1/user/recently-viewed/clear
 * @desc Clear recently viewed products
 * @access Private/Public
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    const sessionId = req.cookies.get('sessionId')?.value;

    if (!userId && !sessionId) {
      return NextResponse.json(errorResponse('No session found'), { status: 400 });
    }

    await prisma.recentlyViewed.deleteMany({
      where: userId ? { userId } : { sessionId },
    });

    return NextResponse.json(
      successResponse({
        message: 'Recently viewed products cleared successfully',
      })
    );
  } catch (error: any) {
    console.error('Clear recently viewed error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to clear recently viewed products'), {
      status: 500,
    });
  }
}
