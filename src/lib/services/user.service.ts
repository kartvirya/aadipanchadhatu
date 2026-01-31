import { prisma } from "@/lib/db/client";
import { Prisma } from "@prisma/client";
import { getPaginationParams, getPaginationResponse } from "@/lib/utils/pagination";
import bcrypt from "bcryptjs";

export interface UserFilters {
  role?: string;
  isActive?: boolean;
  emailVerified?: boolean;
  search?: string;
  sortBy?: "email" | "fullName" | "role" | "createdAt" | "lastLoginAt";
  sortOrder?: "asc" | "desc";
  dateFrom?: string;
  dateTo?: string;
}

export async function getUsers(
  filters: UserFilters = {},
  page = 1,
  limit = 20
) {
  const { page: pageNum, limit: limitNum } = getPaginationParams(page, limit);

  const where: Prisma.UserWhereInput = {};
  
  if (filters.role) {
    where.role = filters.role;
  }
  
  // Only filter by isActive if explicitly provided
  if (filters.isActive !== undefined && filters.isActive !== null) {
    where.isActive = filters.isActive;
  }
  
  // Only filter by emailVerified if explicitly provided
  if (filters.emailVerified !== undefined && filters.emailVerified !== null) {
    where.emailVerified = filters.emailVerified;
  }
  
  // Add search filters
  if (filters.search) {
    where.OR = [
      { email: { contains: filters.search, mode: "insensitive" } },
      { fullName: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search, mode: "insensitive" } },
    ];
  }
  
  // Add date filters
  if (filters.dateFrom || filters.dateTo) {
    where.createdAt = {};
    if (filters.dateFrom) {
      where.createdAt.gte = new Date(filters.dateFrom);
    }
    if (filters.dateTo) {
      where.createdAt.lte = new Date(filters.dateTo);
    }
  }

  // Log the where clause for debugging
  console.log("Prisma where clause:", JSON.stringify(where, null, 2));

  // Determine sort order
  let orderBy: Prisma.UserOrderByWithRelationInput = { createdAt: "desc" };
  if (filters.sortBy) {
    const order = filters.sortOrder || "desc";
    switch (filters.sortBy) {
      case "email":
        orderBy = { email: order };
        break;
      case "fullName":
        orderBy = { fullName: order };
        break;
      case "role":
        orderBy = { role: order };
        break;
      case "createdAt":
        orderBy = { createdAt: order };
        break;
      case "lastLoginAt":
        orderBy = { lastLoginAt: order };
        break;
    }
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        permissions: true,
        emailVerified: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            orders: true,
            addresses: true,
            wishlistItems: true,
          },
        },
      },
      orderBy,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
    prisma.user.count({ where }),
  ]);

  return getPaginationResponse(users, total, pageNum, limitNum);
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      permissions: true,
      emailVerified: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
      orders: {
        take: 10,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          paymentStatus: true,
          totalAmount: true,
          createdAt: true,
        },
      },
      addresses: {
        orderBy: { createdAt: "desc" },
      },
      wishlistItems: {
        take: 10,
        include: {
          product: {
            select: {
              id: true,
              title: true,
              slug: true,
              price: true,
              images: {
                where: { isPrimary: true },
                take: 1,
              },
            },
          },
        },
      },
      _count: {
        select: {
          orders: true,
          addresses: true,
          wishlistItems: true,
          blogs: true,
        },
      },
    },
  });
}

export async function createUser(data: {
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
  role?: string;
  permissions?: string[];
  emailVerified?: boolean;
  isActive?: boolean;
}) {
  const passwordHash = await bcrypt.hash(data.password, 10);

  // Build the data object explicitly to avoid passing undefined values
  const userData: any = {
    email: data.email,
    passwordHash,
    role: data.role || "customer",
    permissions: data.permissions || [],
    emailVerified: data.emailVerified !== undefined ? data.emailVerified : false,
    isActive: data.isActive !== undefined ? data.isActive : true,
  };

  // Only add optional fields if they have values
  if (data.fullName !== undefined && data.fullName !== null && data.fullName.trim() !== "") {
    userData.fullName = data.fullName;
  }
  if (data.phone !== undefined && data.phone !== null && data.phone.trim() !== "") {
    userData.phone = data.phone;
  }

  return prisma.user.create({
    data: userData,
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      permissions: true,
      emailVerified: true,
      isActive: true,
      createdAt: true,
    },
  });
}

export async function updateUser(
  id: string,
  data: {
    fullName?: string;
    phone?: string;
    role?: string;
    permissions?: string[];
    emailVerified?: boolean;
    isActive?: boolean;
    password?: string;
  }
) {
  const updateData: Prisma.UserUpdateInput = {
    ...(data.fullName !== undefined && { fullName: data.fullName || null }),
    ...(data.phone !== undefined && { phone: data.phone || null }),
    ...(data.role !== undefined && { role: data.role }),
    ...(data.permissions !== undefined && { permissions: data.permissions }),
    ...(data.emailVerified !== undefined && { emailVerified: data.emailVerified }),
    ...(data.isActive !== undefined && { isActive: data.isActive }),
    ...(data.password && {
      passwordHash: await bcrypt.hash(data.password, 10),
    }),
  };

  return prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      permissions: true,
      emailVerified: true,
      isActive: true,
      updatedAt: true,
    },
  });
}

export async function deleteUser(id: string) {
  return prisma.user.delete({
    where: { id },
  });
}

export async function updateLastLogin(id: string) {
  return prisma.user.update({
    where: { id },
    data: { lastLoginAt: new Date() },
  });
}

// Calculate user statistics
export async function getUserStatistics(userId: string) {
  const [orders, totalSpent] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      select: {
        totalAmount: true,
        status: true,
        paymentStatus: true,
        createdAt: true,
      },
    }),
    prisma.order.aggregate({
      where: {
        userId,
        paymentStatus: "paid",
      },
      _sum: {
        totalAmount: true,
      },
    }),
  ]);

  const totalOrders = orders.length;
  const totalAmount = totalSpent._sum.totalAmount || 0;
  const averageOrderValue = totalOrders > 0 ? Number(totalAmount) / totalOrders : 0;

  return {
    totalOrders,
    totalSpent: Number(totalAmount),
    averageOrderValue,
    orders,
  };
}
