import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { successResponse, errorResponse } from '@/lib/utils/api-response';
import { searchSuggestionsSchema } from '@/lib/validations/search.schema';
import { ZodError } from 'zod';

/**
 * @route GET /api/v1/search/suggestions
 * @desc Get search suggestions based on query
 * @access Public
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = Object.fromEntries(req.nextUrl.searchParams);
    const validated = searchSuggestionsSchema.parse(searchParams);

    const { q, limit } = validated;

    // Get product suggestions
    const productSuggestions = await prisma.product.findMany({
      where: {
        AND: [
          {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
            ],
          },
          { status: 'published' },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        discountedPrice: true,
        images: {
          where: { isPrimary: true },
          take: 1,
          select: { imageUrl: true },
        },
      },
      take: Math.ceil(limit / 2),
      orderBy: { createdAt: 'desc' },
    });

    // Get blog suggestions
    const blogSuggestions = await prisma.blog.findMany({
      where: {
        AND: [
          {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { tags: { hasSome: [q] } },
            ],
          },
          { status: 'published' },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        featuredImage: true,
      },
      take: Math.ceil(limit / 2),
      orderBy: { views: 'desc' },
    });

    // Get popular search terms (categories and tags that match)
    const categories = await prisma.category.findMany({
      where: {
        name: { contains: q, mode: 'insensitive' },
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
      take: 5,
    });

    // Get unique tags from blogs
    const blogsWithTags = await prisma.blog.findMany({
      where: {
        tags: { hasSome: [q] },
        status: 'published',
      },
      select: { tags: true },
      take: 10,
    });
    const allTags = blogsWithTags.flatMap((b) => b.tags || []);
    const uniqueTags = Array.from(new Set(allTags))
      .filter((tag) => tag.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 5);

    return NextResponse.json(
      successResponse({
        suggestions: {
          products: productSuggestions.map((p) => ({
            id: p.id,
            name: p.title,
            slug: p.slug,
            thumbnail: p.images[0]?.imageUrl,
            price: Number(p.discountedPrice ?? p.price),
            type: 'product',
          })),
          blogs: blogSuggestions.map((b) => ({
            id: b.id,
            title: b.title,
            slug: b.slug,
            featuredImage: b.featuredImage,
            type: 'blog',
          })),
          categories: categories.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            type: 'category',
          })),
          tags: uniqueTags.map((tag) => ({
            name: tag,
            type: 'tag',
          })),
        },
        meta: {
          query: q,
          totalSuggestions:
            productSuggestions.length +
            blogSuggestions.length +
            categories.length +
            uniqueTags.length,
        },
      })
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return errorResponse('Validation failed', 400, error.errors);
    }

    console.error('Search suggestions error:', error);
    return errorResponse(error.message || 'Failed to get suggestions', 500);
  }
}
