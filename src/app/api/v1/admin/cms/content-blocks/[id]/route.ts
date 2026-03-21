import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { z } from 'zod';

const updateContentBlockSchema = z.object({
  identifier: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  content: z.any().optional(),
  imageUrl: z.string().refine((v) => !v || v.startsWith('/') || v.startsWith('http')).optional(),
  metadata: z.any().optional(),
  contentType: z.string().optional(),
  position: z.string().optional(),
  displayOrder: z.number().optional(),
  isActive: z.boolean().optional(),
});

/**
 * @route PUT /api/v1/admin/cms/content-blocks/[id]
 * @desc Update content block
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
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const blockId = resolvedParams.id;
    const body = await req.json();
    const validatedData = updateContentBlockSchema.parse(body);

    const existingBlock = await prisma.contentBlock.findUnique({
      where: { id: blockId },
    });

    if (!existingBlock) {
      return NextResponse.json(errorResponse('Content block not found'), { status: 404 });
    }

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
      ...(existingBlock.metadata as object || {}),
      ...(metadata || {}),
      ...(contentType !== undefined && { contentType }),
      ...(position !== undefined && { position }),
      ...(displayOrder !== undefined && { displayOrder }),
    };
    const updateData: Record<string, unknown> = {};
    if (identifier !== undefined) updateData.identifier = identifier;
    if (title !== undefined) updateData.title = title;
    if (parsedContent !== undefined) updateData.content = parsedContent;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (Object.keys(extraMeta).length) updateData.metadata = extraMeta;
    if (isActive !== undefined) updateData.isActive = isActive;

    const contentBlock = await prisma.contentBlock.update({
      where: { id: blockId },
      data: updateData,
    });

    return NextResponse.json(
      successResponse({
        contentBlock,
        message: 'Content block updated successfully',
      })
    );
  } catch (error: any) {
    console.error('Update content block error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to update content block'), {
      status: 500,
    });
  }
}

/**
 * @route DELETE /api/v1/admin/cms/content-blocks/[id]
 * @desc Delete content block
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
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const blockId = resolvedParams.id;

    const existingBlock = await prisma.contentBlock.findUnique({
      where: { id: blockId },
    });

    if (!existingBlock) {
      return NextResponse.json(errorResponse('Content block not found'), { status: 404 });
    }

    await prisma.contentBlock.delete({
      where: { id: blockId },
    });

    return NextResponse.json(
      successResponse({
        message: 'Content block deleted successfully',
      })
    );
  } catch (error: any) {
    console.error('Delete content block error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to delete content block'), {
      status: 500,
    });
  }
}
