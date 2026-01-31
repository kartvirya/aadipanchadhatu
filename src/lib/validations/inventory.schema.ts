import { z } from 'zod';

export const inventoryAdjustmentSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  quantity: z.number().int('Quantity must be an integer'),
  transactionType: z.enum(['sale', 'purchase', 'adjustment', 'return']),
  notes: z.string().optional(),
  referenceType: z.enum(['order', 'purchase_order', 'manual']).optional(),
  referenceId: z.string().optional(),
});

export const inventoryQuerySchema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().optional().transform(val => val ? Math.min(parseInt(val) || 20, 100) : 20),
  productId: z.string().uuid().optional(),
  transactionType: z.enum(['sale', 'purchase', 'adjustment', 'return']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const lowStockThresholdSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  threshold: z.number().int().min(0, 'Threshold must be non-negative'),
});
