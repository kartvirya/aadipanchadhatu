import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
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
              { name: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              { tags: { hasSome: [q] } },
            ],
          },
        ],
      };

      // Apply filters
      if (category) {
        productWhere.AND.push({
          categories: {
            some: {
              slug: category,
            },
          },
        });
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        const priceFilter: any = {};
        if (minPrice !== undefined) priceFilter.gte = minPrice;
        if (maxPrice !== undefined) priceFilter.lte = maxPrice;
        productWhere.AND.push({ price: priceFilter });
      }

      if (minRating !== undefined) {
        productWhere.AND.push({ averageRating: { gte: minRating } });
      }

      if (inStock !== undefined && inStock) {
        productWhere.AND.push({ stock: { gt: 0 } });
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
        case 'rating':
          orderBy = { averageRating: 'desc' };
          break;
        case 'newest':
          orderBy = { createdAt: 'desc' };
          break;
        default: // relevance - use default order
          orderBy = { name: 'asc' };
      }

      products = await prisma.product.findMany({
        where: productWhere,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          price: true,
          salePrice: true,
          thumbnail: true,
          images: true,
          stock: true,
          averageRating: true,
          reviewCount: true,
          categories: {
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
          { published: true },
        ],
      };

      if (category) {
        blogWhere.AND.push({
          category: {
            slug: category,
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
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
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
      return NextResponse.json(errorResponse('Validation failed', error.errors), { status: 400 });
    }

    console.error('Search error:', error);
    return NextResponse.json(errorResponse(error.message || 'Failed to perform search'), {
      status: 500,
    });
  }
}
