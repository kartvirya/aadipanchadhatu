import { getServerSession } from "next-auth";
import { authOptions } from "./config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/client";
import { hasPermission, type Permission } from "@/lib/utils/permissions";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user;
}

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

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== "admin" && user.role !== "staff") {
    redirect("/");
  }
  return user;
}

export async function isAdmin() {
  const user = await getCurrentUser();
  return user?.role === "admin" || user?.role === "staff";
}

/**
 * Check if user has a specific permission
 */
export async function userHasPermission(requiredPermission: Permission): Promise<boolean> {
  const user = await getCurrentUserWithPermissions();
  if (!user) {
    return false;
  }
  return hasPermission(user.permissions, user.role, requiredPermission);
}

/**
 * Require a specific permission (redirects if not authorized)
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
