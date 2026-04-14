import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { z } from 'zod';

const emptyToUndefined = (v: unknown) =>
  typeof v === 'string' && v.trim() === '' ? undefined : v;

const createBannerSchema = z.object({
  type: z.string().default('hero'),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.preprocess(emptyToUndefined, z.string().optional()),
  description: z.preprocess(emptyToUndefined, z.string().optional()),
  imageUrl: z.string().min(1, 'Image URL is required'),
  linkUrl: z.preprocess(emptyToUndefined, z.string().optional()),
  buttonText: z.preprocess(emptyToUndefined, z.string().optional()),
  position: z.enum(['left', 'center', 'right', 'main', 'side']).default('main'),
  discountPrimary: z.preprocess(emptyToUndefined, z.string().optional()),
  discountLine1: z.preprocess(emptyToUndefined, z.string().optional()),
  discountLine2: z.preprocess(emptyToUndefined, z.string().optional()),
  salePrice: z.preprocess(emptyToUndefined, z.string().optional()),
  originalPrice: z.preprocess(emptyToUndefined, z.string().optional()),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

/**
 * @route GET /api/v1/admin/cms/banners
 * @desc Get all banners (Admin)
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
    const type = searchParams.get('type');
    const skip = (page - 1) * limit;

    const where: any = {};
    if (type) {
      where.type = type;
    }

    const [banners, total] = await Promise.all([
      prisma.banner.findMany({
        where,
        orderBy: [
          { type: 'asc' },
          { displayOrder: 'asc' },
        ],
        skip,
        take: limit,
      }),
      prisma.banner.count({ where }),
    ]);

    return successResponse({
      banners,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Get admin banners error:', error);
    return errorResponse(error.message || 'Failed to get banners', 500);
  }
}

/**
 * @route POST /api/v1/admin/cms/banners
 * @desc Create new banner
 * @access Private (Admin)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const body = await req.json();
    const validatedData = createBannerSchema.parse(body);

    const bannerData = { ...validatedData } as Record<string, unknown>;
    if (validatedData.startDate) {
      bannerData.startDate = new Date(validatedData.startDate);
    }
    if (validatedData.endDate) {
      bannerData.endDate = new Date(validatedData.endDate);
    }

    const banner = await prisma.banner.create({
      data: bannerData as Parameters<typeof prisma.banner.create>[0]["data"],
    });

    return successResponse({
      banner,
      message: 'Banner created successfully',
    });
  } catch (error: any) {
    console.error('Create banner error:', error);
    const message = error?.issues
      ? error.issues.map((i: { path: string[]; message: string }) => `${i.path.join('.')}: ${i.message}`).join('; ')
      : error.message || 'Failed to create banner';
    return errorResponse(message, 400);
  }
}