"use client";
export const dynamic = 'force-dynamic';
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPermissionsByResource, getDefaultPermissionsForRole } from "@/lib/utils/permissions";
import type { Permission } from "@/lib/validations/user.schema";

export default function NewUserPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    phone: "",
    role: "customer" as "customer" | "admin" | "staff",
    permissions: getDefaultPermissionsForRole("customer"),
    emailVerified: false,
    isActive: true,
  });
  const permissionsByResource = getPermissionsByResource();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleRoleChange = (role: string) => {
    setFormData((prev) => {
      const newRole = role as "customer" | "admin" | "staff";
      // Set default permissions for role
      let defaultPermissions = getDefaultPermissionsForRole(newRole);
      // If switching from admin/staff to customer, clear permissions
      if (newRole === "customer") {
        defaultPermissions = [];
      }
      return {
        ...prev,
        role: newRole,
        permissions: defaultPermissions,
      };
    });
  };

  const handlePermissionToggle = (permission: Permission) => {
    setFormData((prev) => {
      const permissions = prev.permissions.includes(permission)
        ? prev.permissions.filter((p) => p !== permission)
        : [...prev.permissions, permission];
      return { ...prev, permissions };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const payload = {
        email: formData.email.trim(),
        password: formData.password,
        fullName: formData.fullName.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        role: formData.role,
        permissions:
          formData.role === "admin" || formData.role === "staff"
            ? formData.permissions
            : [],
        emailVerified: formData.emailVerified,
        isActive: formData.isActive,
      };

      const res = await fetch("/api/v1/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        alert("User created successfully!");
        router.push(`/admin/users/${data.data.id}`);
      } else {
        if (data.errors) {
          const newErrors: Record<string, string> = {};
          data.errors.forEach((err: any) => {
            newErrors[err.path.join(".")] = err.message;
          });
          setErrors(newErrors);
        } else {
          // Handle specific error messages
          const errorMessage = data.message || "Failed to create user";
          
          // Check if it's a duplicate email error (409 status or message contains "email")
          if (errorMessage.toLowerCase().includes("email already exists") || 
              errorMessage.toLowerCase().includes("email") && errorMessage.toLowerCase().includes("already")) {
            setErrors({ email: "A user with this email already exists. Please use a different email address." });
          } else {
            setErrors({ _general: errorMessage });
            alert(errorMessage);
          }
        }
      }
    } catch (error) {
      console.error("Error creating user:", error);
      alert("Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/admin/users">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Create New User</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>User Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="email">
                  Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className={cn(errors.email && "border-destructive")}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email}</p>
                )}
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="password">
                  Password <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  className={cn(errors.password && "border-destructive")}
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Password must be at least 8 characters
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={cn(errors.fullName && "border-destructive")}
                />
                {errors.fullName && (
                  <p className="text-sm text-destructive">{errors.fullName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  className={cn(errors.phone && "border-destructive")}
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">{errors.phone}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={(e) => handleRoleChange(e.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="customer">Customer</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex items-center gap-2 space-y-2">
                <input
                  type="checkbox"
                  id="emailVerified"
                  name="emailVerified"
                  checked={formData.emailVerified}
                  onChange={handleChange}
                  className="w-4 h-4"
                />
                <Label htmlFor="emailVerified" className="cursor-pointer">
                  Email Verified
                </Label>
              </div>

              <div className="flex items-center gap-2 space-y-2">
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-4 h-4"
                />
                <Label htmlFor="isActive" className="cursor-pointer">
                  Active Account
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Permissions (only for staff/admin) */}
        {(formData.role === "admin" || formData.role === "staff") && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Permissions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(permissionsByResource).map(([resource, permissions]) => (
                <div key={resource} className="space-y-2">
                  <Label className="text-sm font-medium capitalize">{resource}</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {permissions.map(({ value, label }) => (
                      <label
                        key={value}
                        className="flex items-center gap-2 p-2 border border-border rounded hover:bg-muted/50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={formData.permissions.includes(value)}
                          onChange={() => handlePermissionToggle(value)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end">
          <Link href="/admin/users">
            <Button variant="outline" disabled={loading}>
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={loading}>
            <Save className="w-4 h-4 mr-2" />
            {loading ? "Creating..." : "Create User"}
          </Button>
        </div>
      </form>
    </div>
  );
}
