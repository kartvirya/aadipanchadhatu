import { NextRequest } from 'next/server';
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
      return unauthorizedResponse();
    }

    const contentBlocks = await prisma.contentBlock.findMany({
      orderBy: { identifier: 'asc' },
    });

    return successResponse({
      contentBlocks,
      total: contentBlocks.length,
    });
  } catch (error: any) {
    console.error('Get admin content blocks error:', error);
    return errorResponse(error.message || 'Failed to get content blocks', 500);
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
      return unauthorizedResponse();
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
    const payload = {
      title,
      content: parsedContent ?? undefined,
      imageUrl: imageUrl || undefined,
      metadata: Object.keys(extraMeta).length ? extraMeta : undefined,
      isActive: isActive ?? true,
    };
    const contentBlock = await prisma.contentBlock.upsert({
      where: { identifier },
      create: {
        identifier,
        ...payload,
      },
      update: payload,
    });

    return successResponse({
      contentBlock,
      message: 'Content block saved successfully',
    });
  } catch (error: any) {
    console.error('Create content block error:', error);
    return errorResponse(error.message || 'Failed to create content block', 500);
  }
}
