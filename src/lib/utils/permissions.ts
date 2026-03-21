import { PERMISSIONS, ROLE_PERMISSIONS, type Permission } from "@/lib/validations/user.schema";

export type { Permission };

/**
 * Check if a user has a specific permission
 */
export function hasPermission(
  userPermissions: string[],
  userRole: string,
  requiredPermission: Permission
): boolean {
  // Admin has all permissions
  if (userRole === "admin") {
    return true;
  }

  // Check if user has the permission explicitly
  if (userPermissions.includes(requiredPermission)) {
    return true;
  }

  // Check role-based default permissions
  const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
  return rolePermissions.includes(requiredPermission);
}

/**
 * Check if user has any of the required permissions
 */
export function hasAnyPermission(
  userPermissions: string[],
  userRole: string,
  requiredPermissions: Permission[]
): boolean {
  return requiredPermissions.some((permission) =>
    hasPermission(userPermissions, userRole, permission)
  );
}

/**
 * Check if user has all of the required permissions
 */
export function hasAllPermissions(
  userPermissions: string[],
  userRole: string,
  requiredPermissions: Permission[]
): boolean {
  return requiredPermissions.every((permission) =>
    hasPermission(userPermissions, userRole, permission)
  );
}

/**
 * Get all available permissions grouped by resource
 */
export function getPermissionsByResource() {
  const grouped: Record<string, Array<{ value: Permission; label: string }>> = {};

  Object.entries(PERMISSIONS).forEach(([key, label]) => {
    const [resource] = key.split(":");
    if (!grouped[resource]) {
      grouped[resource] = [];
    }
    grouped[resource].push({ value: key as Permission, label });
  });

  return grouped;
}

/**
 * Get default permissions for a role
 */
export function getDefaultPermissionsForRole(role: string): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}
