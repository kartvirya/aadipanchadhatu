"use client";
export const dynamic = 'force-dynamic';
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  User as UserIcon,
  Filter,
  X,
  Calendar,
  Mail,
  Phone,
  MoreVertical,
  Shield,
  CheckCircle,
  XCircle,
  Ban,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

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
  _count?: {
    orders: number;
    addresses: number;
    wishlistItems: number;
  };
}

export default function AdminUsers() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [verifiedFilter, setVerifiedFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<{
    role?: string;
    fullName?: string;
    phone?: string;
  }>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, [page, searchQuery, roleFilter, statusFilter, verifiedFilter, sortBy, sortOrder, dateFrom, dateTo]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      
      if (searchQuery) params.append("search", searchQuery);
      if (roleFilter) params.append("role", roleFilter);
      if (statusFilter === "active") params.append("isActive", "true");
      if (statusFilter === "inactive") params.append("isActive", "false");
      if (verifiedFilter === "verified") params.append("emailVerified", "true");
      if (verifiedFilter === "unverified") params.append("emailVerified", "false");
      if (sortBy) params.append("sortBy", sortBy);
      if (sortOrder) params.append("sortOrder", sortOrder);
      if (dateFrom) params.append("dateFrom", dateFrom);
      if (dateTo) params.append("dateTo", dateTo);

      const apiUrl = `/api/v1/admin/users?${params}`;
      console.log("Fetching users with URL:", apiUrl);
      console.log("Filters:", { statusFilter, verifiedFilter, roleFilter, searchQuery });
      
      const res = await fetch(apiUrl);
      const data = await res.json();
      
      console.log("API Response:", { success: data.success, dataLength: data.data?.data?.length, total: data.data?.pagination?.total });
      
      if (!res.ok) {
        console.error("API Error:", data);
        alert(data.message || "Failed to fetch users");
        setUsers([]);
        return;
      }
      
      if (data.success) {
        // Handle paginated response structure: { data: [...], pagination: {...} }
        const responseData = data.data;
        const usersData = responseData?.data || [];
        const paginationData = responseData?.pagination || {};
        
        console.log("Users fetched:", usersData.length, "Total:", paginationData.total);
        console.log("First user sample:", usersData[0]);
        
        setUsers(Array.isArray(usersData) ? usersData : []);
        setTotalPages(paginationData.totalPages || 1);
        setTotal(paginationData.total || 0);
      } else {
        console.error("API returned success=false:", data);
        setUsers([]);
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleQuickEdit = (user: User) => {
    setEditingUser(user.id);
    setEditValues({ role: user.role, fullName: user.fullName || "", phone: user.phone || "" });
  };

  const handleQuickEditSave = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/admin/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editValues),
      });
      const data = await res.json();
      if (data.success) {
        setEditingUser(null);
        setEditValues({});
        fetchUsers();
      } else {
        alert(data.message || "Failed to update user");
      }
    } catch (error) {
      alert("Failed to update user");
    }
  };

  const handleQuickEditCancel = () => {
    setEditingUser(null);
    setEditValues({});
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;

    try {
      const res = await fetch(`/api/v1/admin/users/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchUsers();
        setSelectedUsers(selectedUsers.filter((u) => u !== id));
      } else {
        alert(data.message || "Failed to delete user");
      }
    } catch (error) {
      alert("Failed to delete user");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedUsers.length === 0) return;
    setDeleting(true);
    try {
      await Promise.all(
        selectedUsers.map((id) =>
          fetch(`/api/v1/admin/users/${id}`, { method: "DELETE" })
        )
      );
      setSelectedUsers([]);
      setShowDeleteModal(false);
      fetchUsers();
    } catch (error) {
      alert("Failed to delete users");
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkStatusUpdate = async (isActive: boolean) => {
    if (selectedUsers.length === 0) return;
    try {
      await Promise.all(
        selectedUsers.map((id) =>
          fetch(`/api/v1/admin/users/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isActive }),
          })
        )
      );
      setSelectedUsers([]);
      fetchUsers();
    } catch (error) {
      alert("Failed to update users");
    }
  };

  const handleBulkRoleUpdate = async (role: string) => {
    if (selectedUsers.length === 0) return;
    try {
      await Promise.all(
        selectedUsers.map((id) =>
          fetch(`/api/v1/admin/users/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role }),
          })
        )
      );
      setSelectedUsers([]);
      fetchUsers();
    } catch (error) {
      alert("Failed to update users");
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/v1/admin/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      const data = await res.json();
      if (data.success) {
        fetchUsers();
      } else {
        alert(data.message || "Failed to update user");
      }
    } catch (error) {
      alert("Failed to update user");
    }
  };

  const handleToggleVerification = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/v1/admin/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailVerified: !currentStatus }),
      });
      const data = await res.json();
      if (data.success) {
        fetchUsers();
      } else {
        alert(data.message || "Failed to update user");
      }
    } catch (error) {
      alert("Failed to update user");
    }
  };

  const toggleSelectUser = (id: string) => {
    setSelectedUsers((prev) =>
      prev.includes(id) ? prev.filter((u) => u !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map((u) => u.id));
    }
  };

  const getRoleVariant = (role: string) => {
    switch (role) {
      case "admin":
        return "destructive";
      case "staff":
        return "secondary";
      default:
        return "outline";
    }
  };

  const hasActiveFilters = searchQuery || roleFilter || statusFilter || verifiedFilter || dateFrom || dateTo;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Users</h1>
        <Link href="/admin/users/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add New User
          </Button>
        </Link>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                id="roleFilter"
                name="roleFilter"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Roles</option>
                <option value="customer">Customer</option>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
              <select
                id="statusFilter"
                name="statusFilter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <select
                id="verifiedFilter"
                name="verifiedFilter"
                value={verifiedFilter}
                onChange={(e) => {
                  setVerifiedFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Verification</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
              </select>
              <select
                id="sortBy"
                name="sortBy"
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [by, order] = e.target.value.split("-");
                  setSortBy(by);
                  setSortOrder(order as "asc" | "desc");
                }}
                className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
                <option value="email-asc">Email A-Z</option>
                <option value="email-desc">Email Z-A</option>
                <option value="fullName-asc">Name A-Z</option>
                <option value="fullName-desc">Name Z-A</option>
                <option value="role-asc">Role A-Z</option>
                <option value="role-desc">Role Z-A</option>
              </select>
            </div>

            {/* Advanced Filters */}
            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between mb-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                >
                  <Filter className="w-4 h-4 mr-2" />
                  {showAdvancedFilters ? "Hide" : "Show"} Advanced Filters
                </Button>
                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setRoleFilter("");
                      setStatusFilter("");
                      setVerifiedFilter("");
                      setDateFrom("");
                      setDateTo("");
                      setPage(1);
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Clear Filters
                  </Button>
                )}
              </div>

              {showAdvancedFilters && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Created Date Range</Label>
                    <div className="flex gap-2">
                      <Input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => {
                          setDateFrom(e.target.value);
                          setPage(1);
                        }}
                      />
                      <Input
                        type="date"
                        value={dateTo}
                        onChange={(e) => {
                          setDateTo(e.target.value);
                          setPage(1);
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>

          {/* Bulk Actions */}
          {selectedUsers.length > 0 && (
            <div className="mt-4 p-4 bg-primary/10 rounded-lg flex items-center justify-between">
              <span className="text-sm text-primary font-medium">
                {selectedUsers.length} user(s) selected
              </span>
              <div className="flex gap-2">
                <select
                  id="bulkRoleSelect"
                  name="bulkRoleSelect"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleBulkRoleUpdate(e.target.value);
                    }
                  }}
                  className="h-10 w-40 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Change Role...</option>
                  <option value="customer">Set as Customer</option>
                  <option value="staff">Set as Staff</option>
                  <option value="admin">Set as Admin</option>
                </select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkStatusUpdate(true)}
                >
                  Activate Selected
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkStatusUpdate(false)}
                >
                  Deactivate Selected
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setShowDeleteModal(true)}
                >
                  Delete Selected
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedUsers([])}
                >
                  Clear
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center space-y-4">
              <p className="text-muted-foreground">
                {total > 0 
                  ? `No users match your current filters. (${total} total users)` 
                  : "No users found. Create your first user to get started."}
              </p>
              {total === 0 && (
                <Link href="/admin/users/new">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create First User
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <button
                        onClick={toggleSelectAll}
                        className="flex items-center justify-center"
                      >
                        {selectedUsers.length === users.length ? (
                          <CheckSquare className="w-4 h-4" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Verified</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="w-12">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <button
                          onClick={() => toggleSelectUser(user.id)}
                          className="flex items-center justify-center"
                        >
                          {selectedUsers.includes(user.id) ? (
                            <CheckSquare className="w-4 h-4" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{user.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {editingUser === user.id ? (
                          <div className="flex flex-col gap-1">
                            <Input
                              type="text"
                              value={editValues.fullName || ""}
                              onChange={(e) =>
                                setEditValues({ ...editValues, fullName: e.target.value })
                              }
                              className="w-full"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleQuickEditSave(user.id);
                                } else if (e.key === "Escape") {
                                  handleQuickEditCancel();
                                }
                              }}
                              autoFocus
                            />
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleQuickEditSave(user.id)}
                              >
                                ✓
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={handleQuickEditCancel}
                              >
                                ✕
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 p-1 rounded text-left w-full"
                            onClick={() => handleQuickEdit(user)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleQuickEdit(user);
                              }
                            }}
                            title="Click to edit"
                          >
                            <UserIcon className="w-4 h-4 text-muted-foreground" />
                            <span>{user.fullName || "-"}</span>
                          </button>
                        )}
                      </TableCell>
                      <TableCell>
                        {editingUser === user.id ? (
                          <div className="flex flex-col gap-1">
                            <Input
                              type="tel"
                              value={editValues.phone || ""}
                              onChange={(e) =>
                                setEditValues({ ...editValues, phone: e.target.value })
                              }
                              className="w-full"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleQuickEditSave(user.id);
                                } else if (e.key === "Escape") {
                                  handleQuickEditCancel();
                                }
                              }}
                            />
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm">{user.phone || "-"}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {editingUser === user.id ? (
                          <select
                            id={`role-edit-${user.id}`}
                            name={`role-edit-${user.id}`}
                            value={editValues.role || ""}
                            onChange={(e) =>
                              setEditValues({ ...editValues, role: e.target.value })
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleQuickEditSave(user.id);
                              } else if (e.key === "Escape") {
                                handleQuickEditCancel();
                              }
                            }}
                            className="h-10 w-32 rounded-md border border-input bg-background px-3 py-2 text-sm"
                          >
                            <option value="customer">Customer</option>
                            <option value="staff">Staff</option>
                            <option value="admin">Admin</option>
                          </select>
                        ) : (
                          <Badge
                            variant={getRoleVariant(user.role) as any}
                            className="cursor-pointer hover:opacity-80"
                            onClick={() => handleQuickEdit(user)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleQuickEdit(user);
                              }
                            }}
                            title="Click to edit"
                          >
                            <Shield className="w-3 h-3 mr-1" />
                            {user.role}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.isActive ? "success" : "destructive"}
                          className="cursor-pointer hover:opacity-80"
                          onClick={() => handleToggleActive(user.id, user.isActive)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleToggleActive(user.id, user.isActive);
                            }
                          }}
                          title="Click to toggle"
                        >
                          {user.isActive ? (
                            <>
                              <UserCheck className="w-3 h-3 mr-1" />
                              Active
                            </>
                          ) : (
                            <>
                              <Ban className="w-3 h-3 mr-1" />
                              Inactive
                            </>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.emailVerified ? "success" : "secondary"}
                          className="cursor-pointer hover:opacity-80"
                          onClick={() => handleToggleVerification(user.id, user.emailVerified)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleToggleVerification(user.id, user.emailVerified);
                            }
                          }}
                          title="Click to toggle"
                        >
                          {user.emailVerified ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Verified
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 mr-1" />
                              Unverified
                            </>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{user._count?.orders || 0}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {new Date(user.createdAt).toLocaleDateString()}
                        </div>
                        {user.lastLoginAt && (
                          <div className="text-xs text-muted-foreground mt-1">
                            Last login: {new Date(user.lastLoginAt).toLocaleDateString()}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="relative">
                        <div className="relative">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              const button = e.currentTarget;
                              const rect = button.getBoundingClientRect();
                              setMenuPosition({
                                top: rect.bottom + 4,
                                right: window.innerWidth - rect.right,
                              });
                              setOpenMenuId(openMenuId === user.id ? null : user.id);
                            }}
                            className="h-8 w-8 p-0"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="border-t border-border px-6 py-4 flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Showing {(page - 1) * limit + 1} to{" "}
                    {Math.min(page * limit, total)} of {total} users
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <div className="flex gap-1">
                      {Array.from(
                        { length: Math.min(5, totalPages) },
                        (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (page <= 3) {
                            pageNum = i + 1;
                          } else if (page >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = page - 2 + i;
                          }
                          return (
                            <Button
                              key={pageNum}
                              variant={page === pageNum ? "default" : "outline"}
                              size="sm"
                              onClick={() => setPage(pageNum)}
                            >
                              {pageNum}
                            </Button>
                          );
                        }
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={page === totalPages}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dropdown Menu Portal */}
      {openMenuId && menuPosition && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => {
              setOpenMenuId(null);
              setMenuPosition(null);
            }}
          />
          <div
            className="fixed z-50 w-48 bg-background border border-border rounded-md shadow-lg"
            style={{
              top: `${menuPosition.top}px`,
              right: `${menuPosition.right}px`,
            }}
          >
            <div className="py-1 max-h-[400px] overflow-y-auto">
              {users
                .filter((u) => u.id === openMenuId)
                .map((user) => (
                  <div key={user.id}>
                    <Link href={`/admin/users/${user.id}`}>
                      <button
                        className="w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center gap-2"
                        onClick={() => {
                          setOpenMenuId(null);
                          setMenuPosition(null);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                        Edit User
                      </button>
                    </Link>
                    <button
                      className="w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center gap-2"
                      onClick={() => {
                        handleToggleActive(user.id, user.isActive);
                        setOpenMenuId(null);
                        setMenuPosition(null);
                      }}
                    >
                      {user.isActive ? (
                        <>
                          <Ban className="w-4 h-4" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4" />
                          Activate
                        </>
                      )}
                    </button>
                    <button
                      className="w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center gap-2"
                      onClick={() => {
                        handleToggleVerification(user.id, user.emailVerified);
                        setOpenMenuId(null);
                        setMenuPosition(null);
                      }}
                    >
                      {user.emailVerified ? (
                        <>
                          <XCircle className="w-4 h-4" />
                          Unverify Email
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Verify Email
                        </>
                      )}
                    </button>
                    <div className="border-t border-border my-1" />
                    <button
                      className="w-full text-left px-4 py-2 text-sm hover:bg-destructive/10 text-destructive flex items-center gap-2"
                      onClick={() => {
                        handleDelete(user.id);
                        setOpenMenuId(null);
                        setMenuPosition(null);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete User
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="max-w-md w-full mx-4">
            <CardHeader>
              <CardTitle>Confirm Delete</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                Are you sure you want to delete {selectedUsers.length} user(s)?
                This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleBulkDelete}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
