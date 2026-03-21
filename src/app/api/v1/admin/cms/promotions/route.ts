import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { z } from 'zod';

const createPromotionSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  discountType: z.enum(['percentage', 'fixed', 'bogo']).default('percentage'),
  discountValue: z.number().min(0).optional(),
  imageUrl: z.string().refine((v) => !v || v.startsWith('/') || v.startsWith('http')).optional(),
  linkUrl: z.string().refine((v) => !v || v.startsWith('/') || v.startsWith('http')).optional(),
  buttonText: z.string().optional(),
  backgroundColor: z.string().default('#F5F5F7'),
  textColor: z.string().default('#000000'),
  position: z.enum(['banner', 'sidebar', 'popup', 'countdown']).default('banner'),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

const updatePromotionSchema = createPromotionSchema.partial();

/**
 * @route GET /api/v1/admin/cms/promotions
 * @desc Get all promotions (Admin)
 * @access Private (Admin)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const position = searchParams.get('position');
    const skip = (page - 1) * limit;

    const where: any = {};
    if (position) {
      where.position = position;
    }

    const [promotions, total] = await Promise.all([
      prisma.promotion.findMany({
        where,
        orderBy: [
          { position: 'asc' },
          { displayOrder: 'asc' },
        ],
        skip,
        take: limit,
      }),
      prisma.promotion.count({ where }),
    ]);

    return NextResponse.json(
      successResponse({
        promotions,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      })
    );
  } catch (error: any) {
    console.error('Get admin promotions error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get promotions'), {
      status: 500,
    });
  }
}

/**
 * @route POST /api/v1/admin/cms/promotions
 * @desc Create new promotion
 * @access Private (Admin)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const body = await req.json();
    const validatedData = createPromotionSchema.parse(body);

    // Convert date strings to Date objects if provided
    const promotionData: any = { ...validatedData };
    if (validatedData.startDate) {
      promotionData.startDate = new Date(validatedData.startDate);
    }
    if (validatedData.endDate) {
      promotionData.endDate = new Date(validatedData.endDate);
    }

    const promotion = await prisma.promotion.create({
      data: promotionData,
    });

    return NextResponse.json(
      successResponse({
        promotion,
        message: 'Promotion created successfully',
      })
    );
  } catch (error: any) {
    console.error('Create promotion error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to create promotion'), {
      status: 500,
    });
  }
}