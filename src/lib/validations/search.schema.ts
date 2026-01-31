import { z } from 'zod';

export const searchSchema = z.object({
  q: z.string().min(1, 'Search query is required').max(100, 'Search query too long'),
  type: z.enum(['all', 'products', 'blogs']).optional().default('all'),
  category: z.string().optional(),
  minPrice: z.string().regex(/^\d+(\.\d{1,2})?$/).optional().transform(val => val ? parseFloat(val) : undefined),
  maxPrice: z.string().regex(/^\d+(\.\d{1,2})?$/).optional().transform(val => val ? parseFloat(val) : undefined),
  minRating: z.string().regex(/^[1-5]$/).optional().transform(val => val ? parseInt(val) : undefined),
  inStock: z.enum(['true', 'false']).optional().transform(val => val === 'true'),
  sortBy: z.enum(['relevance', 'price_asc', 'price_desc', 'rating', 'newest']).optional().default('relevance'),
  page: z.string().regex(/^\d+$/).optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().regex(/^\d+$/).optional().transform(val => val ? Math.min(parseInt(val) || 20, 100) : 20),
});

export const searchSuggestionsSchema = z.object({
  q: z.string().min(1).max(100),
  limit: z.string().regex(/^\d+$/).optional().transform(val => val ? Math.min(parseInt(val) || 10, 20) : 10),
});
