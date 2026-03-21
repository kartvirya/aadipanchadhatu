import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { z } from 'zod';

const createContentBlockSchema = z.object({
  identifier: z.string().min(1, 'Identifier is required'),
  title: z.string().min(1, 'Title is required'),
  content: z.any().optional(),
  imageUrl: z.string().refine((v) => !v || v.startsWith('/') || v.startsWith('http')).optional(),
  metadata: z.any().optional(),
  contentType: z.string().optional(),
  position: z.string().optional(),
  displayOrder: z.number().optional(),
  isActive: z.boolean().default(true),
});

const updateContentBlockSchema = createContentBlockSchema.partial();

/**
 * @route GET /api/v1/admin/cms/content-blocks
 * @desc Get all content blocks (Admin)
 * @access Private (Admin)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const contentBlocks = await prisma.contentBlock.findMany({
      orderBy: { identifier: 'asc' },
    });

    return NextResponse.json(
      successResponse({
        contentBlocks,
        total: contentBlocks.length,
      })
    );
  } catch (error: any) {
    console.error('Get admin content blocks error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get content blocks'), {
      status: 500,
    });
  }
}

/**
 * @route POST /api/v1/admin/cms/content-blocks
 * @desc Create new content block
 * @access Private (Admin)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const body = await req.json();
    const validatedData = createContentBlockSchema.parse(body);

    const { identifier, title, content, imageUrl, metadata, contentType, position, displayOrder, isActive } = validatedData;
    let parsedContent = content;
    if (typeof content === 'string' && content.trim()) {
      try {
        parsedContent = JSON.parse(content);
      } catch {
        parsedContent = { raw: content };
      }
    }
    const extraMeta = {
      ...(metadata || {}),
      ...(contentType && { contentType }),
      ...(position && { position }),
      ...(displayOrder != null && { displayOrder }),
    };
    const contentBlock = await prisma.contentBlock.create({
      data: {
        identifier,
        title,
        content: parsedContent ?? undefined,
        imageUrl: imageUrl || undefined,
        metadata: Object.keys(extraMeta).length ? extraMeta : undefined,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json(
      successResponse({
        contentBlock,
        message: 'Content block created successfully',
      })
    );
  } catch (error: any) {
    console.error('Create content block error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to create content block'), {
      status: 500,
    });
  }
}
