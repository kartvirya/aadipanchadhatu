import { z } from 'zod';

export const addToWishlistSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
});

export const removeFromWishlistSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
});
