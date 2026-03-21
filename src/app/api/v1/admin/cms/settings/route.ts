import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/utils/api-response';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/config';
import { z } from 'zod';

const createSettingSchema = z.object({
  key: z.string().min(1, 'Key is required'),
  value: z.string().min(1, 'Value is required'),
  type: z.enum(['text', 'number', 'boolean', 'json', 'url', 'email']).default('text'),
  group: z.string().optional(),
  isPublic: z.boolean().default(true),
});

const updateSettingSchema = z.object({
  value: z.string().min(1, 'Value is required'),
  type: z.enum(['text', 'number', 'boolean', 'json', 'url', 'email']).optional(),
  group: z.string().optional(),
  isPublic: z.boolean().optional(),
});

/**
 * @route GET /api/v1/admin/cms/settings
 * @desc Get all site settings (Admin)
 * @access Private (Admin)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const group = searchParams.get('group');

    const where: any = {};
    if (group) {
      where.group = group;
    }

    const settings = await prisma.siteSetting.findMany({
      where,
      orderBy: [
        { group: 'asc' },
        { key: 'asc' },
      ],
    });

    return NextResponse.json(
      successResponse({
        settings,
        total: settings.length,
      })
    );
  } catch (error: any) {
    console.error('Get admin settings error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get settings'), {
      status: 500,
    });
  }
}

/**
 * @route POST /api/v1/admin/cms/settings
 * @desc Create new site setting
 * @access Private (Admin)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const body = await req.json();
    const validatedData = createSettingSchema.parse(body);

    // Check if key already exists
    const existingSetting = await prisma.siteSetting.findUnique({
      where: { key: validatedData.key },
    });

    if (existingSetting) {
      return NextResponse.json(
        errorResponse('Setting with this key already exists'),
        { status: 400 }
      );
    }

    const setting = await prisma.siteSetting.create({
      data: {
        key: validatedData.key,
        value: validatedData.value,
        type: validatedData.type ?? "text",
        group: validatedData.group ?? null,
        isPublic: validatedData.isPublic ?? true,
      },
    });

    return NextResponse.json(
      successResponse({
        setting,
        message: 'Setting created successfully',
      })
    );
  } catch (error: any) {
    console.error('Create setting error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to create setting'), {
      status: 500,
    });
  }
}

/**
 * @route PUT /api/v1/admin/cms/settings
 * @desc Bulk update settings
 * @access Private (Admin)
 */
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const body = await req.json();
    
    if (!Array.isArray(body.settings)) {
      return NextResponse.json(errorResponse('Settings array is required'), { status: 400 });
    }

    const bulkSchema = z.object({
      key: z.string().min(1, 'Key is required'),
      value: z.string().min(1, 'Value is required'),
      type: z.enum(['text', 'number', 'boolean', 'json', 'url', 'email']).optional(),
      group: z.string().optional(),
      isPublic: z.boolean().optional(),
    });

    const updates = [];
    for (const setting of body.settings) {
      const validatedData = bulkSchema.parse(setting);
      updates.push(
        prisma.siteSetting.upsert({
          where: { key: validatedData.key },
          update: {
            value: validatedData.value,
            type: validatedData.type ?? undefined,
            group: validatedData.group ?? undefined,
            isPublic: validatedData.isPublic ?? undefined,
          },
          create: {
            key: validatedData.key,
            value: validatedData.value,
            type: validatedData.type ?? 'text',
            group: validatedData.group ?? null,
            isPublic: validatedData.isPublic ?? true,
          },
        })
      );
    }

    const updatedSettings = await prisma.$transaction(updates);

    return NextResponse.json(
      successResponse({
        settings: updatedSettings,
        message: 'Settings updated successfully',
      })
    );
  } catch (error: any) {
    console.error('Update settings error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to update settings'), {
      status: 500,
    });
  }
}