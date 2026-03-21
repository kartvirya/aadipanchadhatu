import { z } from 'zod';

export const createReturnSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
  items: z.array(
    z.object({
      orderItemId: z.string().uuid('Invalid order item ID'),
      quantity: z.number().int().min(1, 'Quantity must be at least 1'),
      reason: z.enum(['defective', 'wrong_item', 'not_as_described', 'changed_mind', 'other']),
      reasonDetails: z.string().min(10, 'Please provide details (min 10 characters)').max(500),
      images: z.array(z.string().url()).optional(),
    })
  ).min(1, 'At least one item is required'),
  refundMethod: z.enum(['original_payment', 'store_credit']),
  images: z.array(z.string().url()).optional(),
});

export const updateReturnStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'processing', 'completed']),
  adminNotes: z.string().optional(),
  refundAmount: z.number().min(0).optional(),
});
