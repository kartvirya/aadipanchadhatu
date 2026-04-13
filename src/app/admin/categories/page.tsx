"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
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
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Copy,
  Eye,
  Filter,
  X,
  ChevronUp,
  ChevronDown,
  List,
  Network,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  displayOrder: number;
  isActive: boolean;
  isPopular?: boolean;
  parentId?: string;
  parent?: {
    id: string;
    name: string;
  };
  children?: Category[];
  _count?: {
    products: number;
  };
}

export default function AdminCategories() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [parentFilter, setParentFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("displayOrder");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "tree">("list");
  const [allCategories, setAllCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (viewMode === "tree") {
      fetchAllCategories();
    } else {
      fetchCategories();
    }
  }, [page, searchQuery, statusFilter, parentFilter, sortBy, sortOrder, viewMode]);

  const fetchAllCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/categories?limit=1000");
      const data = await res.json();
      if (data.success) {
        const allCats = data.data.data || data.data || [];
        setAllCategories(allCats);
        // Also set categories for tree view
        setCategories(allCats);
      }
    } catch (error) {
      console.error("Failed to fetch all categories", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(searchQuery && { search: searchQuery }),
        ...(statusFilter && { status: statusFilter }),
        ...(parentFilter && { parentId: parentFilter }),
        ...(sortBy && { sortBy }),
        ...(sortOrder && { sortOrder }),
      });

      const res = await fetch(`/api/v1/admin/categories?${params}`);
      const data = await res.json();
      if (data.success) {
        setCategories(data.data.data || data.data);
        setTotalPages(data.data.pagination?.totalPages || 1);
        setTotal(data.data.pagination?.total || data.data.length || 0);
      }
    } catch (error) {
      console.error("Failed to fetch categories", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCategories();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    try {
      const res = await fetch(`/api/v1/admin/categories/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchCategories();
        setSelectedCategories(selectedCategories.filter((c) => c !== id));
      } else {
        alert(data.message || "Failed to delete category");
      }
    } catch (error) {
      alert("Failed to delete category");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedCategories.length === 0) return;
    setDeleting(true);
    try {
      await Promise.all(
        selectedCategories.map((id) =>
          fetch(`/api/v1/admin/categories/${id}`, { method: "DELETE" })
        )
      );
      setSelectedCategories([]);
      setShowDeleteModal(false);
      fetchCategories();
    } catch (error) {
      alert("Failed to delete categories");
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkStatusUpdate = async (isActive: boolean) => {
    if (selectedCategories.length === 0) return;
    try {
      await Promise.all(
        selectedCategories.map((id) =>
          fetch(`/api/v1/admin/categories/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isActive }),
          })
        )
      );
      setSelectedCategories([]);
      fetchCategories();
    } catch (error) {
      alert("Failed to update categories");
    }
  };

  const handleTogglePopular = async (category: Category, value: boolean) => {
    try {
      const res = await fetch(`/api/v1/admin/categories/${category.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isPopular: value }),
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.message || "Failed to update popular category flag");
        return;
      }
      const patch = (c: Category) =>
        c.id === category.id ? { ...c, isPopular: value } : c;
      setCategories((prev) => prev.map(patch));
      setAllCategories((prev) => prev.map(patch));
    } catch {
      alert("Failed to update popular category flag");
    }
  };

  const handleDuplicate = async (id: string) => {
    if (!confirm("Are you sure you want to duplicate this category?")) return;

    try {
      const category =
        categories.find((c) => c.id === id) || allCategories.find((c) => c.id === id);
      if (!category) return;

      const res = await fetch(`/api/v1/admin/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${category.name} (Copy)`,
          slug: `${category.slug}-copy-${Date.now()}`,
          description: category.description,
          parentId: category.parentId,
          imageUrl: category.imageUrl,
          displayOrder: category.displayOrder,
          isActive: false,
          isPopular: false,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("Category duplicated successfully!");
        fetchCategories();
      } else {
        alert(data.message || "Failed to duplicate category");
      }
    } catch (error) {
      alert("Failed to duplicate category");
    }
  };

  const handleMoveOrder = async (id: string, direction: "up" | "down") => {
    const category = categories.find((c) => c.id === id);
    if (!category) return;

    const currentIndex = categories.findIndex((c) => c.id === id);
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const targetCategory = categories[targetIndex];
    const newOrder = targetCategory.displayOrder;
    const oldOrder = category.displayOrder;

    try {
      // Swap display orders
      await Promise.all([
        fetch(`/api/v1/admin/categories/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayOrder: newOrder }),
        }),
        fetch(`/api/v1/admin/categories/${targetCategory.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayOrder: oldOrder }),
        }),
      ]);

      fetchCategories();
    } catch (error) {
      alert("Failed to reorder category");
    }
  };

  const handleExportCategories = () => {
    const params = new URLSearchParams({
      export: "csv",
      ...(searchQuery && { search: searchQuery }),
      ...(statusFilter && { status: statusFilter }),
      ...(parentFilter && { parentId: parentFilter }),
      ...(sortBy && { sortBy }),
      ...(sortOrder && { sortOrder }),
    });
    window.open(`/api/v1/admin/categories?${params.toString()}`, "_blank");
  };

  const toggleSelectCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedCategories.length === categories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(categories.map((c) => c.id));
    }
  };

  // Get all parent categories for filter
  const parentCategories = categories.filter((c) => !c.parentId);

  // Build tree structure
  const buildTree = (items: Category[]): (Category & { children?: Category[] })[] => {
    if (!items || items.length === 0) return [];

    const map = new Map<string, Category & { children?: Category[] }>();
    const roots: (Category & { children?: Category[] })[] = [];

    // Create map of all categories
    items.forEach((item) => {
      map.set(item.id, { ...item, children: [] });
    });

    // Build tree
    items.forEach((item) => {
      const node = map.get(item.id);
      if (!node) return;

      if (item.parentId && map.has(item.parentId)) {
        const parent = map.get(item.parentId);
        if (parent) {
          if (!parent.children) parent.children = [];
          parent.children.push(node);
        }
      } else {
        roots.push(node);
      }
    });

    // Sort roots and children by displayOrder
    const sortByOrder = (cats: (Category & { children?: Category[] })[]) => {
      return cats.sort((a, b) => a.displayOrder - b.displayOrder).map(cat => {
        if (cat.children && cat.children.length > 0) {
          cat.children = sortByOrder(cat.children);
        }
        return cat;
      });
    };

    return sortByOrder(roots);
  };

  const renderTreeItem = (category: Category & { children?: Category[] }, level = 0): React.ReactNode => {
    const hasChildren = category.children && category.children.length > 0;
    return (
      <>
        <TableRow key={category.id}>
          <TableCell>
            <button
              onClick={() => toggleSelectCategory(category.id)}
              className="flex items-center justify-center"
            >
              {selectedCategories.includes(category.id) ? (
                <CheckSquare className="w-4 h-4" />
              ) : (
                <Square className="w-4 h-4" />
              )}
            </button>
          </TableCell>
          <TableCell>
            {category.imageUrl ? (
              <img
                src={category.imageUrl}
                alt={category.name}
                className="w-12 h-12 object-cover rounded"
              />
            ) : (
              <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                <ImageIcon className="w-4 h-4 text-muted-foreground" />
              </div>
            )}
          </TableCell>
          <TableCell className="font-medium">
            <div className="flex items-center gap-2" style={{ paddingLeft: `${level * 24}px` }}>
              {hasChildren && <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              {!hasChildren && level > 0 && <div className="w-4" />}
              {category.name}
            </div>
          </TableCell>
          <TableCell className="font-mono text-sm text-muted-foreground">
            {category.slug}
          </TableCell>
          <TableCell className="text-muted-foreground">
            {category.parent?.name || "-"}
          </TableCell>
          <TableCell>{category._count?.products || 0}</TableCell>
          <TableCell>
            <div className="flex items-center gap-1">
              <span className="text-sm">{category.displayOrder}</span>
              <div className="flex flex-col">
                <button
                  onClick={() => handleMoveOrder(category.id, "up")}
                  className="p-0.5 hover:bg-muted rounded"
                  title="Move up"
                >
                  <ChevronUp className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleMoveOrder(category.id, "down")}
                  className="p-0.5 hover:bg-muted rounded"
                  title="Move down"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>
            </div>
          </TableCell>
          <TableCell>
            <Badge variant={category.isActive ? "success" : "secondary"}>
              {category.isActive ? "Active" : "Inactive"}
            </Badge>
          </TableCell>
          <TableCell>
            <div className="flex items-center gap-2">
              <Switch
                checked={Boolean(category.isPopular)}
                onCheckedChange={(v) => handleTogglePopular(category, v)}
                aria-label={`Popular on home for ${category.name}`}
              />
              <span className="text-xs text-muted-foreground whitespace-nowrap">Home</span>
            </div>
          </TableCell>
          <TableCell>
            <div className="flex gap-2">
              <Link href={`/admin/categories/${category.id}`}>
                <Button variant="ghost" size="sm" title="Edit">
                  <Edit className="w-4 h-4" />
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDuplicate(category.id)}
                title="Duplicate"
              >
                <Copy className="w-4 h-4" />
              </Button>
              {category.slug && (
                <Link
                  href={`/shop-with-sidebar?category=${encodeURIComponent(category.slug)}`}
                  target="_blank"
                >
                  <Button variant="ghost" size="sm" title="Preview">
                    <Eye className="w-4 h-4" />
                  </Button>
                </Link>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(category.id)}
                title="Delete"
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
        {hasChildren &&
          category.children!.map((child) => renderTreeItem(child, level + 1))}
      </>
    );
  };

  const treeCategories = viewMode === "tree" ? buildTree(allCategories) : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Categories</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCategories}>
            <Download className="w-4 h-4 mr-2" />
            Export Categories
          </Button>
          <div className="flex border border-border rounded-lg">
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="rounded-r-none"
            >
              <List className="w-4 h-4 mr-2" />
              List
            </Button>
            <Button
              variant={viewMode === "tree" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("tree")}
              className="rounded-l-none"
            >
              <Network className="w-4 h-4 mr-2" />
              Tree
            </Button>
          </div>
          <Link href="/admin/categories/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add New Category
            </Button>
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <select
                value={parentFilter}
                onChange={(e) => {
                  setParentFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Categories</option>
                <option value="null">Top Level Only</option>
                {parentCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [by, order] = e.target.value.split("-");
                  setSortBy(by);
                  setSortOrder(order as "asc" | "desc");
                }}
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="displayOrder-asc">Order (Low-High)</option>
                <option value="displayOrder-desc">Order (High-Low)</option>
                <option value="name-asc">Name A-Z</option>
                <option value="name-desc">Name Z-A</option>
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
              </select>
            </div>

            {/* Advanced Filters */}
            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                >
                  <Filter className="w-4 h-4 mr-2" />
                  {showAdvancedFilters ? "Hide" : "Show"} Advanced Filters
                </Button>
                {(searchQuery || statusFilter || parentFilter) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setStatusFilter("");
                      setParentFilter("");
                      setPage(1);
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          </form>

          {/* Bulk Actions */}
          {selectedCategories.length > 0 && (
            <div className="mt-4 p-4 bg-primary/10 rounded-lg flex items-center justify-between">
              <span className="text-sm text-primary font-medium">
                {selectedCategories.length} category(ies) selected
              </span>
              <div className="flex gap-2">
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
                  onClick={() => setSelectedCategories([])}
                >
                  Clear
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Categories Table */}
      <Card>
        <CardContent className="p-0">
          {loading && viewMode === "list" ? (
            <div className="p-8 text-center text-muted-foreground">
              All Categories
            </div>
          ) : viewMode === "tree" && allCategories.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              Loading tree view...
            </div>
          ) : viewMode === "list" && categories.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No categories found
            </div>
          ) : viewMode === "tree" && treeCategories.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No categories found
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <button
                        onClick={toggleSelectAll}
                        className="flex items-center justify-center"
                      >
                        {selectedCategories.length === categories.length ? (
                          <CheckSquare className="w-4 h-4" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Parent</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="whitespace-nowrap">Popular (home)</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {viewMode === "tree" ? (
                    treeCategories.length > 0 ? (
                      treeCategories.map((category) => renderTreeItem(category))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                          Loading tree view...
                        </TableCell>
                      </TableRow>
                    )
                  ) : (
                    categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell>
                          <button
                            onClick={() => toggleSelectCategory(category.id)}
                            className="flex items-center justify-center"
                          >
                            {selectedCategories.includes(category.id) ? (
                              <CheckSquare className="w-4 h-4" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </TableCell>
                        <TableCell>
                          {category.imageUrl ? (
                            <img
                              src={category.imageUrl}
                              alt={category.name}
                              className="w-12 h-12 object-cover rounded"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                              <ImageIcon className="w-4 h-4 text-muted-foreground" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell className="font-mono text-sm text-muted-foreground">
                          {category.slug}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {category.parent?.name || "-"}
                        </TableCell>
                        <TableCell>{category._count?.products || 0}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <span className="text-sm">{category.displayOrder}</span>
                            <div className="flex flex-col">
                              <button
                                onClick={() => handleMoveOrder(category.id, "up")}
                                className="p-0.5 hover:bg-muted rounded"
                                title="Move up"
                              >
                                <ChevronUp className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleMoveOrder(category.id, "down")}
                                className="p-0.5 hover:bg-muted rounded"
                                title="Move down"
                              >
                                <ChevronDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={category.isActive ? "success" : "secondary"}>
                            {category.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={Boolean(category.isPopular)}
                              onCheckedChange={(v) => handleTogglePopular(category, v)}
                              aria-label={`Popular on home for ${category.name}`}
                            />
                            <span className="text-xs text-muted-foreground whitespace-nowrap">Home</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Link href={`/admin/categories/${category.id}`}>
                              <Button variant="ghost" size="sm" title="Edit">
                                <Edit className="w-4 h-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDuplicate(category.id)}
                              title="Duplicate"
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            {category.slug && (
                              <Link
                                href={`/shop-with-sidebar?category=${encodeURIComponent(category.slug)}`}
                                target="_blank"
                              >
                                <Button variant="ghost" size="sm" title="Preview">
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </Link>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(category.id)}
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              {/* Pagination - Only show in list view */}
              {viewMode === "list" && totalPages > 1 && (
                <div className="border-t border-border px-6 py-4 flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Showing {(page - 1) * limit + 1} to{" "}
                    {Math.min(page * limit, total)} of {total} categories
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
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="max-w-md w-full mx-4">
            <CardHeader>
              <CardTitle>Confirm Delete</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                Are you sure you want to delete {selectedCategories.length}{" "}
                category(ies)? This action cannot be undone.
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
