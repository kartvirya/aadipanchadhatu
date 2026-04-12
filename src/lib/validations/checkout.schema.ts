import { z } from "zod";

export const addressSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  addressLine1: z.string().min(1, "Address line 1 is required"),
  addressLine2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().optional(),
  postalCode: z.string().min(1, "Postal code is required"),
  country: z.string().default("Nepal"),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export const createOrderSchema = z.object({
  shippingAddress: addressSchema,
  billingAddress: addressSchema,
  paymentMethod: z.enum(["esewa", "cod", "bank_transfer"], {
    required_error: "Payment method is required",
  }),
  shippingMethod: z.enum(["standard", "express"]).default("standard"),
  couponCode: z.string().optional(),
  notes: z.string().max(500, "Notes must be less than 500 characters").optional(),
});

export const checkoutSummarySchema = z.object({
  couponCode: z.string().optional(),
  shippingMethod: z.enum(["standard", "express"]).default("standard"),
  city: z.string().min(1, "City is required for shipping calculation"),
});

export const applyCouponSchema = z.object({
  code: z.string().min(1, "Coupon code is required"),
  amount: z.number().positive("Order amount must be positive"),
});

export const paymentInitiateSchema = z.object({
  orderId: z.string().uuid("Invalid order ID"),
  paymentMethod: z.enum(["esewa", "cod", "bank_transfer"]),
  returnUrl: z.string().url().optional(),
  failureUrl: z.string().url().optional(),
});

export const paymentVerifySchema = z.object({
  orderId: z.string().uuid("Invalid order ID"),
  esewaTransactionId: z.string().optional(),
  esewaData: z.record(z.string()).optional(),
});

export const shippingOptionsSchema = z.object({
  city: z.string().min(1, "City is required"),
  state: z.string().optional(),
  postalCode: z.string().min(1, "Postal code is required"),
  weight: z.number().positive().optional().default(1),
  value: z.number().min(0, "Order value cannot be negative"),
});

// Authentication Schemas
export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
  image: z.string().url().optional(),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Verification token is required"),
});