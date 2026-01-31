import { z } from "zod";

// Permission format: "resource:action" (e.g., "products:write", "orders:read")
export const permissionSchema = z.string().regex(
  /^[a-z]+:[a-z]+$/,
  "Permission must be in format 'resource:action'"
);

export const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().optional(),
  phone: z.string().optional(),
  role: z.enum(["customer", "admin", "staff"]).default("customer"),
  permissions: z.array(permissionSchema).optional(),
  emailVerified: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = z.object({
  fullName: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  role: z.enum(["customer", "admin", "staff"]).optional(),
  permissions: z.array(permissionSchema).optional(),
  emailVerified: z.boolean().optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8, "Password must be at least 8 characters").optional(),
});

export const userQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val) : 20)),
  role: z.enum(["customer", "admin", "staff"]).optional(),
  isActive: z.string().optional().transform((val) => {
    if (!val || val === "") return undefined;
    if (val === "true") return true;
    if (val === "false") return false;
    return undefined; // Don't filter if not explicitly set
  }),
  emailVerified: z.string().optional().transform((val) => {
    if (!val || val === "") return undefined;
    if (val === "true") return true;
    if (val === "false") return false;
    return undefined; // Don't filter if not explicitly set
  }),
  search: z.string().optional(),
  sortBy: z.enum(["email", "fullName", "role", "createdAt", "lastLoginAt"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

// Permission definitions
export const PERMISSIONS = {
  // Products
  "products:read": "View products",
  "products:write": "Create/Edit products",
  "products:delete": "Delete products",
  
  // Categories
  "categories:read": "View categories",
  "categories:write": "Create/Edit categories",
  "categories:delete": "Delete categories",
  
  // Orders
  "orders:read": "View orders",
  "orders:write": "Update orders",
  "orders:delete": "Delete orders",
  
  // Users
  "users:read": "View users",
  "users:write": "Create/Edit users",
  "users:delete": "Delete users",
  
  // Blogs
  "blogs:read": "View blogs",
  "blogs:write": "Create/Edit blogs",
  "blogs:delete": "Delete blogs",
  
  // Inventory
  "inventory:read": "View inventory",
  "inventory:write": "Update inventory",
  
  // Coupons
  "coupons:read": "View coupons",
  "coupons:write": "Create/Edit coupons",
  "coupons:delete": "Delete coupons",
  
  // Dashboard
  "dashboard:read": "View dashboard",
  
  // Settings
  "settings:read": "View settings",
  "settings:write": "Update settings",
} as const;

export type Permission = keyof typeof PERMISSIONS;

// Role-based default permissions
export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  admin: Object.keys(PERMISSIONS) as Permission[],
  staff: [
    "products:read",
    "products:write",
    "categories:read",
    "categories:write",
    "orders:read",
    "orders:write",
    "users:read",
    "blogs:read",
    "blogs:write",
    "inventory:read",
    "inventory:write",
    "coupons:read",
    "coupons:write",
    "dashboard:read",
  ],
  customer: [],
};
