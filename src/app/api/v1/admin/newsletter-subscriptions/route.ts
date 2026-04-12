import { NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/client";
import { successResponse, errorResponse } from "@/lib/utils/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { z } from "zod";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  search: z.string().max(200).optional(),
  verified: z.enum(["true", "false", "all"]).optional().default("all"),
  active: z.enum(["true", "false", "all"]).optional().default("all"),
});

/**
 * @route GET /api/v1/admin/newsletter-subscriptions
 * @desc List newsletter signups (admin / staff)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user.role !== "admin" && session.user.role !== "staff")) {
      return errorResponse("Unauthorized access", 401);
    }

    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse(Object.fromEntries(searchParams.entries()));
    if (!parsed.success) {
      return errorResponse("Invalid query", 400, parsed.error.flatten().fieldErrors);
    }

    const { page, limit, search, verified, active } = parsed.data;
    const skip = (page - 1) * limit;

    const where: Prisma.NewsletterSubscriptionWhereInput = {};

    if (search?.trim()) {
      const q = search.trim();
      where.email = { contains: q, mode: "insensitive" };
    }
    if (verified === "true") {
      where.verifiedAt = { not: null };
    } else if (verified === "false") {
      where.verifiedAt = null;
    }
    if (active === "true") {
      where.isActive = true;
    } else if (active === "false") {
      where.isActive = false;
    }

    const [subscriptions, total] = await Promise.all([
      prisma.newsletterSubscription.findMany({
        where,
        orderBy: { subscribedAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          isActive: true,
          verifiedAt: true,
          subscribedAt: true,
          unsubscribedAt: true,
        },
      }),
      prisma.newsletterSubscription.count({ where }),
    ]);

    return successResponse({
      subscriptions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    console.error("List newsletter subscriptions error:", error);
    const message = error instanceof Error ? error.message : "Failed to list subscriptions";
    return errorResponse(message, 500);
  }
}
