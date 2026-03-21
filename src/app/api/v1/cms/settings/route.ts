import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

/**
 * @route GET /api/v1/cms/settings
 * @desc Get public site settings
 * @access Public
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const group = searchParams.get('group');
    const key = searchParams.get('key');

    const where: any = {
      isPublic: true,
    };

    if (group) {
      where.group = group;
    }

    if (key) {
      where.key = key;
    }

    const settings = await prisma.siteSetting.findMany({
      where,
      select: {
        key: true,
        value: true,
        type: true,
        group: true,
      },
      orderBy: {
        key: 'asc',
      },
    });

    // Transform settings into key-value pairs for easier frontend consumption
    const settingsMap = settings.reduce((acc, setting) => {
      acc[setting.key] = {
        value: setting.value,
        type: setting.type,
        group: setting.group,
      };
      return acc;
    }, {} as Record<string, any>);

    return NextResponse.json(
      successResponse({
        settings: settingsMap,
        total: settings.length,
      })
    );
  } catch (error: any) {
    console.error('Get settings error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get settings'), {
      status: 500,
    });
  }
}