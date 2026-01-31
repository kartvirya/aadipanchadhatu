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
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { tags: { hasSome: [q] } },
        ],
      },
      select: {
        id: true,
        name: true,
        slug: true,
        thumbnail: true,
        price: true,
        salePrice: true,
      },
      take: Math.ceil(limit / 2),
      orderBy: [{ averageRating: 'desc' }, { reviewCount: 'desc' }],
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
          { published: true },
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

    // Get unique tags from products
    const productsWithTags = await prisma.product.findMany({
      where: {
        tags: { hasSome: [q] },
      },
      select: {
        tags: true,
      },
      take: 10,
    });

    const allTags = productsWithTags.flatMap((p) => p.tags || []);
    const uniqueTags = [...new Set(allTags)]
      .filter((tag) => tag.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 5);

    return NextResponse.json(
      successResponse({
        suggestions: {
          products: productSuggestions.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            thumbnail: p.thumbnail,
            price: p.salePrice || p.price,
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
      return NextResponse.json(errorResponse('Validation failed', error.errors), { status: 400 });
    }

    console.error('Search suggestions error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to get suggestions'), {
      status: 500,
    });
  }
}
