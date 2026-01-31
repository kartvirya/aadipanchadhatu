import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters").max(1000, "Message must be less than 1000 characters"),
});

export const contactUpdateSchema = z.object({
  status: z.enum(["unread", "read", "archived"]).optional(),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
export type ContactUpdateData = z.infer<typeof contactUpdateSchema>;