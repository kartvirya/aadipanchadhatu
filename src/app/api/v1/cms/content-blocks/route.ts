import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

/**
 * @route GET /api/v1/cms/content-blocks
 * @desc Get content blocks by identifier or all active blocks
 * @access Public
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const identifier = searchParams.get('identifier');

    if (identifier) {
      // Get specific content block
      const contentBlock = await prisma.contentBlock.findFirst({
        where: {
          identifier,
          isActive: true,
        },
        select: {
          id: true,
          identifier: true,
          title: true,
          content: true,
          imageUrl: true,
          metadata: true,
        },
      });

      if (!contentBlock) {
        return NextResponse.json(errorResponse('Content block not found'), { status: 404 });
      }

      return NextResponse.json(
        successResponse({
          contentBlock,
        })
      );
    } else {
      // Get all active content blocks
      const contentBlocks = await prisma.contentBlock.findMany({
        where: {
          isActive: true,
        },
        select: {
          id: true,
          identifier: true,
          title: true,
          content: true,
          imageUrl: true,
          metadata: true,
        },
        orderBy: {
          identifier: 'asc',
        },
      });

      return NextResponse.json(
        successResponse({
          contentBlocks,
          total: contentBlocks.length,
        })
      );
    }
  } catch (error: any) {
    console.error('Get content blocks error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get content blocks'), {
      status: 500,
    });
  }
}