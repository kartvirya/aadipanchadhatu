"use client";
export const dynamic = 'force-dynamic';
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Save, Shield, Package, MapPin, Heart, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPermissionsByResource, getDefaultPermissionsForRole } from "@/lib/utils/permissions";
import type { Permission } from "@/lib/validations/user.schema";

interface User {
  id: string;
  email: string;
  fullName?: string;
  phone?: string;
  role: string;
  permissions: string[];
  emailVerified: boolean;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  orders?: Array<{
    id: string;
    orderNumber: string;
    status: string;
    paymentStatus: string;
    totalAmount: number;
    createdAt: string;
  }>;
  addresses?: Array<{
    id: string;
    type: string;
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    isDefault: boolean;
  }>;
  wishlistItems?: Array<{
    id: string;
    product: {
      id: string;
      title: string;
      slug: string;
      price: number;
      images: Array<{ imageUrl: string }>;
    };
  }>;
  _count?: {
    orders: number;
    addresses: number;
    wishlistItems: number;
    blogs: number;
  };
}

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    role: "customer" as "customer" | "admin" | "staff",
    permissions: getDefaultPermissionsForRole("customer"),
    emailVerified: false,
    isActive: true,
    password: "",
  });
  const [showPasswordField, setShowPasswordField] = useState(false);
  const permissionsByResource = getPermissionsByResource();

  useEffect(() => {
    if (userId) {
      fetchUser();
    }
  }, [userId]);

  const fetchUser = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/users/${userId}`);
      const data = await res.json();
      if (data.success) {
        const userData = data.data;
        setUser(userData);
        setFormData({
          fullName: userData.fullName || "",
          phone: userData.phone || "",
          role: userData.role,
          permissions:
            userData.role === "admin" || userData.role === "staff"
              ? userData.permissions || getDefaultPermissionsForRole(userData.role)
              : [],
          emailVerified: userData.emailVerified || false,
          isActive: userData.isActive ?? true,
          password: "",
        });
      } else {
        alert("User not found");
        router.push("/admin/users");
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
      alert("Failed to fetch user");
      router.push("/admin/users");
    } finally {
      setLoading(false);
    }
  };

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
      let defaultPermissions = getDefaultPermissionsForRole(newRole);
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
    setSaving(true);
    setErrors({});

    try {
      const payload: any = {
        fullName: formData.fullName.trim() || null,
        phone: formData.phone.trim() || null,
        role: formData.role,
        permissions:
          formData.role === "admin" || formData.role === "staff"
            ? formData.permissions
            : [],
        emailVerified: formData.emailVerified,
        isActive: formData.isActive,
      };

      if (formData.password.trim()) {
        payload.password = formData.password;
      }

      const res = await fetch(`/api/v1/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        alert("User updated successfully!");
        fetchUser();
        setShowPasswordField(false);
        setFormData((prev) => ({ ...prev, password: "" }));
        return;
      }
      if (data.errors) {
        const newErrors: Record<string, string> = {};
        data.errors.forEach((err: any) => {
          newErrors[err.path.join(".")] = err.message;
        });
        setErrors(newErrors);
        return;
      }
      alert(data.message || "Failed to update user");
    } catch (error) {
      console.error("Error updating user:", error);
      alert("Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-muted-foreground">Loading user...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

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
          <h1 className="text-3xl font-bold text-foreground">Edit User</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* User Information */}
        <Card>
          <CardHeader>
            <CardTitle>User Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  value={user.email}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  Email cannot be changed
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

              <div className="space-y-2">
                <Label htmlFor="password">Change Password (Optional)</Label>
                {showPasswordField ? (
                  <div className="space-y-2">
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter new password"
                      className={cn(errors.password && "border-destructive")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowPasswordField(false);
                        setFormData((prev) => ({ ...prev, password: "" }));
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowPasswordField(true)}
                  >
                    Change Password
                  </Button>
                )}
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Leave empty to keep current password
                </p>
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

        {/* User Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Total Orders</span>
              </div>
              <p className="text-2xl font-bold">{user._count?.orders || 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Addresses</span>
              </div>
              <p className="text-2xl font-bold">{user._count?.addresses || 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Heart className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Wishlist Items</span>
              </div>
              <p className="text-2xl font-bold">{user._count?.wishlistItems || 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Blogs</span>
              </div>
              <p className="text-2xl font-bold">{user._count?.blogs || 0}</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        {user.orders && user.orders.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {user.orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 border border-border rounded-lg"
                  >
                    <div>
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-medium hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                      <div className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">NPR {Number(order.totalAmount).toLocaleString()}</div>
                      <Badge variant="outline" className="text-xs">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
                {user._count && user._count.orders > 10 && (
                  <Link href={`/admin/orders?userId=${user.id}`}>
                    <Button variant="outline" size="sm" className="w-full">
                      View All {user._count.orders} Orders
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Addresses */}
        {user.addresses && user.addresses.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Addresses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {user.addresses.map((address) => (
                  <div
                    key={address.id}
                    className="p-4 border border-border rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline">{address.type}</Badge>
                      {address.isDefault && (
                        <Badge variant="success">Default</Badge>
                      )}
                    </div>
                    <div className="text-sm">
                      <p className="font-medium">{address.fullName}</p>
                      <p>{address.addressLine1}</p>
                      {address.addressLine2 && <p>{address.addressLine2}</p>}
                      <p>
                        {address.city}, {address.state} {address.postalCode}
                      </p>
                      <p>{address.country}</p>
                      <p className="text-muted-foreground mt-1">{address.phone}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Wishlist */}
        {user.wishlistItems && user.wishlistItems.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Wishlist Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {user.wishlistItems.map((item) => (
                  <Link
                    key={item.id}
                    href={`/admin/products/${item.product.id}`}
                    className="p-3 border border-border rounded-lg hover:bg-muted/50"
                  >
                    {item.product.images && item.product.images.length > 0 && (
                      <img
                        src={item.product.images[0].imageUrl}
                        alt={item.product.title}
                        className="w-full h-32 object-cover rounded mb-2"
                      />
                    )}
                    <p className="font-medium text-sm">{item.product.title}</p>
                    <p className="text-sm text-muted-foreground">
                      NPR {Number(item.product.price).toLocaleString()}
                    </p>
                  </Link>
                ))}
              </div>
              {user._count && user._count.wishlistItems > 10 && (
                <Button variant="outline" size="sm" className="w-full mt-4">
                  View All {user._count.wishlistItems} Items
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end">
          <Link href="/admin/users">
            <Button variant="outline" disabled={saving}>
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
