import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { enrichProductsWithReviewStats } from '@/lib/services/product.service';
import { successResponse, errorResponse } from '@/lib/utils/api-response';
import { searchSchema } from '@/lib/validations/search.schema';
import { ZodError } from 'zod';

/**
 * @route GET /api/v1/search
 * @desc Global search for products and blogs
 * @access Public
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = Object.fromEntries(req.nextUrl.searchParams);
    const validated = searchSchema.parse(searchParams);

    const { q, type, category, minPrice, maxPrice, minRating, inStock, sortBy, page, limit } = validated;

    const skip = (page - 1) * limit;

    let products: any[] = [];
    let blogs: any[] = [];
    let totalProducts = 0;
    let totalBlogs = 0;

    // Search Products
    if (type === 'all' || type === 'products') {
      const productWhere: any = {
        AND: [
          {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
            ],
          },
          { status: 'published' },
        ],
      };

      // Apply filters
      if (category) {
        productWhere.AND.push({
          category: {
            slug: category,
          },
        });
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        const priceFilter: any = {};
        if (minPrice !== undefined) priceFilter.gte = minPrice;
        if (maxPrice !== undefined) priceFilter.lte = maxPrice;
        productWhere.AND.push({ price: priceFilter });
      }

      if (inStock !== undefined && inStock) {
        productWhere.AND.push({ stockQuantity: { gt: 0 } });
      }

      // Get total count
      totalProducts = await prisma.product.count({ where: productWhere });

      // Build order by clause
      let orderBy: any = {};
      switch (sortBy) {
        case 'price_asc':
          orderBy = { price: 'asc' };
          break;
        case 'price_desc':
          orderBy = { price: 'desc' };
          break;
        case 'newest':
          orderBy = { createdAt: 'desc' };
          break;
        default:
          orderBy = { title: 'asc' };
      }

      const found = await prisma.product.findMany({
        where: productWhere,
        select: {
          id: true,
          title: true,
          slug: true,
          description: true,
          price: true,
          discountedPrice: true,
          stockQuantity: true,
          images: true,
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
        orderBy,
        skip: type === 'all' ? 0 : skip,
        take: type === 'all' ? Math.ceil(limit / 2) : limit,
      });
      products = await enrichProductsWithReviewStats(found);
    }

    // Search Blogs
    if (type === 'all' || type === 'blogs') {
      const blogWhere: any = {
        AND: [
          {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { content: { contains: q, mode: 'insensitive' } },
              { excerpt: { contains: q, mode: 'insensitive' } },
              { tags: { hasSome: [q] } },
            ],
          },
          { status: 'published' },
        ],
      };

      if (category) {
        blogWhere.AND.push({
          categories: {
            some: {
              category: { slug: category },
            },
          },
        });
      }

      // Get total count
      totalBlogs = await prisma.blog.count({ where: blogWhere });

      // Order by
      let blogOrderBy: any = { createdAt: 'desc' };
      if (sortBy === 'newest') {
        blogOrderBy = { publishedAt: 'desc' };
      }

      blogs = await prisma.blog.findMany({
        where: blogWhere,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          featuredImage: true,
          publishedAt: true,
          author: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          categories: {
            select: {
              category: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
          tags: true,
          views: true,
        },
        orderBy: blogOrderBy,
        skip: type === 'all' ? 0 : skip,
        take: type === 'all' ? Math.ceil(limit / 2) : limit,
      });
    }

    // Calculate totals
    const totalResults = totalProducts + totalBlogs;
    const totalPages =
      type === 'all'
        ? Math.ceil(totalResults / limit)
        : type === 'products'
        ? Math.ceil(totalProducts / limit)
        : Math.ceil(totalBlogs / limit);

    return NextResponse.json(
      successResponse({
        results: {
          products,
          blogs,
        },
        meta: {
          query: q,
          type,
          totalResults,
          totalProducts,
          totalBlogs,
          page,
          limit,
          totalPages,
          hasMore: page < totalPages,
        },
        filters: {
          category,
          minPrice,
          maxPrice,
          minRating,
          inStock,
          sortBy,
        },
      })
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return errorResponse('Validation failed', 400, error.errors);
    }

    console.error('Search error:', error);
    return errorResponse(error.message || 'Failed to perform search', 500);
  }
}
