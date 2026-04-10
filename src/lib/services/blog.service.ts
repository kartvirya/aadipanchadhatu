import { prisma } from "@/lib/db/client";
import { Prisma } from "@prisma/client";
import { getPaginationParams, getPaginationResponse } from "@/lib/utils/pagination";

export interface BlogFilters {
  categoryId?: string;
  authorId?: string;
  status?: string;
  isFeatured?: boolean;
  search?: string;
  sortBy?: "title" | "createdAt" | "publishedAt" | "views" | "readingTime";
  sortOrder?: "asc" | "desc";
  minViews?: number;
  maxViews?: number;
  dateFrom?: string;
  dateTo?: string;
  publishedDateFrom?: string;
  publishedDateTo?: string;
}

// Helper function to calculate reading time
export function calculateReadingTime(content: string): number {
  // Remove HTML tags and get plain text
  const text = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  // Average reading speed: 200-250 words per minute, we'll use 225
  const words = text.split(/\s+/).filter(word => word.length > 0).length;
  const minutes = Math.ceil(words / 225);
  return minutes || 1; // Minimum 1 minute
}

// Helper function to count words
export function countWords(content: string): number {
  const text = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.split(/\s+/).filter(word => word.length > 0).length;
}

export async function getBlogs(
  filters: BlogFilters = {},
  page = 1,
  limit = 20
) {
  const { page: pageNum, limit: limitNum } = getPaginationParams(page, limit);

  const where: Prisma.BlogWhereInput = {
    ...(filters.status && { status: filters.status }),
    ...(filters.authorId && { authorId: filters.authorId }),
    ...(filters.isFeatured !== undefined && { isFeatured: filters.isFeatured }),
    ...(filters.categoryId && {
      categories: {
        some: {
          categoryId: filters.categoryId,
        },
      },
    }),
    ...(filters.search && {
      OR: [
        { title: { contains: filters.search, mode: "insensitive" } },
        { excerpt: { contains: filters.search, mode: "insensitive" } },
        { content: { contains: filters.search, mode: "insensitive" } },
      ],
    }),
    ...(filters.minViews !== undefined && {
      views: { gte: filters.minViews },
    }),
    ...(filters.maxViews !== undefined && {
      views: { lte: filters.maxViews },
    }),
    ...(filters.dateFrom && {
      createdAt: { gte: new Date(filters.dateFrom) },
    }),
    ...(filters.dateTo && {
      createdAt: { lte: new Date(filters.dateTo) },
    }),
    ...(filters.publishedDateFrom && {
      publishedAt: { gte: new Date(filters.publishedDateFrom) },
    }),
    ...(filters.publishedDateTo && {
      publishedAt: { lte: new Date(filters.publishedDateTo) },
    }),
  };

  // Determine sort order
  let orderBy: Prisma.BlogOrderByWithRelationInput = { createdAt: "desc" };
  if (filters.sortBy) {
    const order = filters.sortOrder || "desc";
    switch (filters.sortBy) {
      case "title":
        orderBy = { title: order };
        break;
      case "createdAt":
        orderBy = { createdAt: order };
        break;
      case "publishedAt":
        orderBy = { publishedAt: order };
        break;
      case "views":
        orderBy = { views: order };
        break;
      case "readingTime":
        orderBy = { readingTime: order };
        break;
    }
  }

  const [blogs, total] = await Promise.all([
    prisma.blog.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
      },
      orderBy,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
    prisma.blog.count({ where }),
  ]);

  return getPaginationResponse(blogs, total, pageNum, limitNum);
}

export async function getBlogById(id: string) {
  return prisma.blog.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          email: true,
          fullName: true,
        },
      },
      categories: {
        include: {
          category: true,
        },
      },
    },
  });
}

export async function getBlogBySlug(slug: string) {
  const includeConfig = {
    author: {
      select: {
        id: true,
        email: true,
        fullName: true,
      },
    },
    categories: {
      include: {
        category: true,
      },
    },
  } as const;

  const exact = await prisma.blog.findUnique({
    where: { slug },
    include: includeConfig,
  });
  if (exact) return exact;

  const decodedSlug = decodeURIComponent(slug || "");
  const normalizedSlug = decodedSlug
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const candidates: Prisma.BlogWhereInput[] = [
    { slug: { equals: decodedSlug, mode: "insensitive" } },
    { title: { equals: decodedSlug, mode: "insensitive" } },
  ];
  if (normalizedSlug) {
    candidates.push({ slug: { equals: normalizedSlug, mode: "insensitive" } });
  }

  return prisma.blog.findFirst({
    where: {
      OR: candidates,
    },
    include: includeConfig,
  });
}

export async function createBlog(data: {
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  sections?: any[];
  featuredImage?: string;
  authorId: string;
  status?: string;
  scheduledPublishAt?: string | null;
  isFeatured?: boolean;
  tags?: string[];
  relatedPostIds?: string[];
  categoryIds?: string[];
  metaTitle?: string;
  metaDescription?: string;
}) {
  const { categoryIds, sections, scheduledPublishAt, ...blogData } = data;

  // If sections are provided, store them as JSON in content field
  const content = sections && sections.length > 0 
    ? JSON.stringify(sections)
    : (data.content || "");

  // Calculate reading time and word count
  const readingTime = calculateReadingTime(content);
  const wordCount = countWords(content);

  // Determine publishedAt based on status and scheduledPublishAt
  let publishedAt: Date | null = null;
  if (data.status === "published") {
    if (scheduledPublishAt) {
      publishedAt = new Date(scheduledPublishAt);
    } else {
      publishedAt = new Date();
    }
  }

  return prisma.blog.create({
    data: {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || null,
      content,
      featuredImage: data.featuredImage || null,
      authorId: data.authorId,
      status: data.status || "draft",
      publishedAt,
      scheduledPublishAt: scheduledPublishAt ? new Date(scheduledPublishAt) : null,
      metaTitle: data.metaTitle || null,
      metaDescription: data.metaDescription || null,
      isFeatured: data.isFeatured || false,
      tags: data.tags || [],
      relatedPostIds: data.relatedPostIds || [],
      readingTime,
      wordCount,
      categories: categoryIds
        ? {
            create: categoryIds.map((categoryId) => ({
              category: { connect: { id: categoryId } },
            })),
          }
        : undefined,
    },
    include: {
      author: true,
      categories: {
        include: {
          category: true,
        },
      },
    },
  });
}

export async function updateBlog(
  id: string,
  data: {
    title?: string;
    slug?: string;
    excerpt?: string;
    content?: string;
    sections?: any[];
    featuredImage?: string;
    status?: string;
    scheduledPublishAt?: string | null;
    isFeatured?: boolean;
    tags?: string[];
    relatedPostIds?: string[];
    categoryIds?: string[];
    metaTitle?: string;
    metaDescription?: string;
  }
) {
  const { categoryIds, sections, scheduledPublishAt, ...blogData } = data;

  // Get current blog to calculate reading time and word count
  const currentBlog = await prisma.blog.findUnique({ where: { id } });
  const contentToUse = sections !== undefined 
    ? (sections.length > 0 ? JSON.stringify(sections) : "")
    : (data.content !== undefined ? data.content : currentBlog?.content || "");

  // Calculate reading time and word count if content changed
  let readingTime = currentBlog?.readingTime;
  let wordCount = currentBlog?.wordCount;
  if (sections !== undefined || data.content !== undefined) {
    readingTime = calculateReadingTime(contentToUse);
    wordCount = countWords(contentToUse);
  }

  // Determine content value
  let content: string | undefined = undefined;
  if (sections !== undefined) {
    content = sections.length > 0 ? JSON.stringify(sections) : "";
  } else if (data.content !== undefined) {
    content = data.content;
  }

  // Handle category updates
  if (categoryIds !== undefined) {
    // Delete existing relations
    await prisma.blogCategoryRelation.deleteMany({
      where: { blogId: id },
    });

    // Create new relations
    if (categoryIds.length > 0) {
      await prisma.blogCategoryRelation.createMany({
        data: categoryIds.map((categoryId) => ({
          blogId: id,
          categoryId,
        })),
      });
    }
  }

  // Determine publishedAt based on status and scheduledPublishAt
  let publishedAt: Date | null | undefined = undefined;
  if (data.status === "published") {
    if (scheduledPublishAt) {
      publishedAt = new Date(scheduledPublishAt);
    } else if (!currentBlog?.publishedAt) {
      publishedAt = new Date();
    }
  }

  // Update blog data - explicitly map only valid Prisma fields
  const updateData: Prisma.BlogUpdateInput = {
    ...(data.title !== undefined && { title: data.title }),
    ...(data.slug !== undefined && { slug: data.slug }),
    ...(data.excerpt !== undefined && { excerpt: data.excerpt || null }),
    ...(content !== undefined && { content }),
    ...(data.featuredImage !== undefined && { featuredImage: data.featuredImage || null }),
    ...(data.status !== undefined && { status: data.status }),
    ...(publishedAt !== undefined && { publishedAt }),
    ...(scheduledPublishAt !== undefined && {
      scheduledPublishAt: scheduledPublishAt ? new Date(scheduledPublishAt) : null,
    }),
    ...(data.metaTitle !== undefined && { metaTitle: data.metaTitle || null }),
    ...(data.metaDescription !== undefined && { metaDescription: data.metaDescription || null }),
    ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
    ...(data.tags !== undefined && { tags: data.tags }),
    ...(data.relatedPostIds !== undefined && { relatedPostIds: data.relatedPostIds }),
    ...(readingTime !== undefined && { readingTime }),
    ...(wordCount !== undefined && { wordCount }),
  };

  return prisma.blog.update({
    where: { id },
    data: updateData,
    include: {
      author: true,
      categories: {
        include: {
          category: true,
        },
      },
    },
  });
}

export async function deleteBlog(id: string) {
  return prisma.blog.delete({
    where: { id },
  });
}

export async function incrementBlogViews(id: string) {
  return prisma.blog.update({
    where: { id },
    data: {
      views: {
        increment: 1,
      },
    },
  });
}
