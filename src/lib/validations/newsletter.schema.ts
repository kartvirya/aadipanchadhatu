import { z } from 'zod';

export const subscribeNewsletterSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const unsubscribeNewsletterSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const verifyNewsletterSchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
});
