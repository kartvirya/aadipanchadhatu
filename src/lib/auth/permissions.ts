import { getServerSession } from "next-auth";
import { authOptions } from "./config";
import { prisma } from "@/lib/db/client";
import { hasPermission } from "@/lib/utils/permissions";
import type { Permission } from "@/lib/validations/user.schema";
import { redirect } from "next/navigation";

/**
 * Get current user with permissions from database
 */
export async function getCurrentUserWithPermissions() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      role: true,
      permissions: true,
    },
  });

  return user;
}

/**
 * Require a specific permission
 */
export async function requirePermission(requiredPermission: Permission) {
  const user = await getCurrentUserWithPermissions();
  
  if (!user) {
    redirect("/signin");
  }

  if (!hasPermission(user.permissions, user.role, requiredPermission)) {
    redirect("/");
  }

  return user;
}

/**
 * Require any of the specified permissions
 */
export async function requireAnyPermission(requiredPermissions: Permission[]) {
  const user = await getCurrentUserWithPermissions();
  
  if (!user) {
    redirect("/signin");
  }

  // Admin has all permissions
  if (user.role === "admin") {
    return user;
  }

  const hasAny = requiredPermissions.some((permission) =>
    hasPermission(user.permissions, user.role, permission)
  );

  if (!hasAny) {
    redirect("/");
  }

  return user;
}

/**
 * Check if user has permission (non-redirecting, for API routes)
 */
export async function checkPermission(
  requiredPermission: Permission
): Promise<{ hasPermission: boolean; user: any | null }> {
  const user = await getCurrentUserWithPermissions();
  
  if (!user) {
    return { hasPermission: false, user: null };
  }

  return {
    hasPermission: hasPermission(user.permissions, user.role, requiredPermission),
    user,
  };
}
