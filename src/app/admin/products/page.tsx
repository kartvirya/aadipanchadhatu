"use client";
import { useEffect, useRef, useState } from "react";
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
  Copy,
  Eye,
  Filter,
  X,
  Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchAllPaginatedAdmin } from "@/lib/utils/fetch-all-paginated";

interface Product {
  id: string;
  sku: string;
  title: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  discountedPrice?: number;
  stockQuantity: number;
  lowStockThreshold: number;
  status: string;
  brand?: string;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: string;
    name: string;
  };
  images: Array<{
    id: string;
    imageUrl: string;
    altText: string;
    isPrimary: boolean;
  }>;
  _count?: {
    variants: number;
    images: number;
  };
}

export default function AdminProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [inventoryProducts, setInventoryProducts] = useState<
    Array<{ id: string; title: string; sku: string }>
  >([]);
  const [selectedInventoryProduct, setSelectedInventoryProduct] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [stockFilter, setStockFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [selectingAllMatching, setSelectingAllMatching] = useState(false);
  const selectPageCheckboxRef = useRef<HTMLInputElement>(null);

  const buildListFilterParams = () => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    if (searchQuery) params.append("search", searchQuery);
    if (statusFilter) params.append("status", statusFilter);
    if (categoryFilter) params.append("categoryId", categoryFilter);
    if (stockFilter === "in-stock") params.append("minStock", "1");
    if (stockFilter === "out-of-stock") params.append("maxStock", "0");
    if (stockFilter === "low-stock") params.append("lowStock", "true");
    if (sortBy) params.append("sortBy", sortBy);
    if (sortOrder) params.append("sortOrder", sortOrder);
    return params;
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchInventoryProducts();
  }, [page, searchQuery, statusFilter, categoryFilter, stockFilter, sortBy, sortOrder]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = buildListFilterParams();

      const res = await fetch(`/api/v1/admin/products?${params}`);
      const data = await res.json();

      if (data.success) {
        // Handle both paginated and non-paginated responses
        const responseData = data.data;
        const productsData = responseData?.data || responseData || [];
        const paginationData = responseData?.pagination || {};

        setProducts(Array.isArray(productsData) ? productsData : []);
        setTotalPages(paginationData.totalPages || 1);
        setTotal(paginationData.total || productsData.length || 0);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Failed to fetch products", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const categoriesData = await fetchAllPaginatedAdmin<{ id: string; name: string }>(
        "/api/v1/admin/categories",
        {
        sortBy: "name",
        sortOrder: "asc",
      });
      setCategories(categoriesData);
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  };

  const fetchInventoryProducts = async () => {
    try {
      const res = await fetch("/api/v1/admin/inventory?limit=1000");
      const data = await res.json();
      if (data.success) {
        const list = data.data?.data || [];
        setInventoryProducts(list);
      }
    } catch (error) {
      console.error("Failed to fetch inventory products", error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const toggleSelectProduct = (id: string) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const pageProductIds = products.map((p) => p.id);
  const allPageSelected =
    pageProductIds.length > 0 && pageProductIds.every((id) => selectedProducts.includes(id));
  const somePageSelected =
    pageProductIds.some((id) => selectedProducts.includes(id)) && !allPageSelected;

  useEffect(() => {
    const el = selectPageCheckboxRef.current;
    if (el) el.indeterminate = somePageSelected;
  }, [somePageSelected]);

  const handleSelectAllMatching = async () => {
    const params = buildListFilterParams();
    params.delete("page");
    params.delete("limit");
    setSelectingAllMatching(true);
    try {
      const res = await fetch(`/api/v1/admin/products/selection-ids?${params}`);
      const data = await res.json();
      if (!data.success || !data.data) {
        alert(data.message || "Could not load all product IDs");
        return;
      }
      const { ids, total, truncated, cap } = data.data as {
        ids: string[];
        total: number;
        truncated: boolean;
        cap: number;
      };
      setSelectedProducts(ids);
      if (truncated) {
        alert(
          `Selected ${ids.length} of ${total} matching products (server limit ${cap}). Narrow filters if you need the rest.`
        );
      }
    } catch {
      alert("Failed to select all matching products");
    } finally {
      setSelectingAllMatching(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product? This action cannot be undone.")) return;

    try {
      const res = await fetch(`/api/v1/admin/products/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchProducts();
        setSelectedProducts(selectedProducts.filter((p) => p !== id));
      } else {
        alert(data.message || "Failed to delete product");
      }
    } catch (error) {
      alert("Failed to delete product");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedProducts.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedProducts.length} product(s)?`)) return;

    setDeleting(true);
    try {
      await Promise.all(
        selectedProducts.map((id) =>
          fetch(`/api/v1/admin/products/${id}`, { method: "DELETE" })
        )
      );
      setSelectedProducts([]);
      setShowDeleteModal(false);
      fetchProducts();
    } catch (error) {
      alert("Failed to delete products");
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkStatusUpdate = async (status: string) => {
    if (selectedProducts.length === 0) return;
    if (!confirm(`Are you sure you want to ${status} ${selectedProducts.length} product(s)?`)) return;

    try {
      await Promise.all(
        selectedProducts.map((id) =>
          fetch(`/api/v1/admin/products/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
          })
        )
      );
      setSelectedProducts([]);
      fetchProducts();
    } catch (error) {
      alert("Failed to update products");
    }
  };

  const handleDuplicate = async (id: string) => {
    if (!confirm("Are you sure you want to duplicate this product?")) return;

    try {
      const res = await fetch(`/api/v1/admin/products/${id}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.success) {
        alert("Product duplicated successfully!");
        fetchProducts();
        // Navigate to edit the new product
        router.push(`/admin/products/${data.data.id}`);
      } else {
        alert(data.message || "Failed to duplicate product");
      }
    } catch (error) {
      alert("Failed to duplicate product");
    }
  };

  const getStockStatus = (product: Product) => {
    if (product.stockQuantity === 0) return { status: "Out of Stock", className: "destructive" };
    if (product.stockQuantity <= product.lowStockThreshold) return { status: "Low Stock", className: "warning" };
    return { status: "In Stock", className: "success" };
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return { label: "Published", className: "success" };
      case "draft":
        return { label: "Draft", className: "secondary" };
      case "archived":
        return { label: "Archived", className: "destructive" };
      default:
        return { label: status, className: "secondary" };
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-foreground">Products</h1>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4 animate-pulse">
                  <div className="w-12 h-12 bg-muted rounded"></div>
                  <div className="flex-1 space-y-2">
                    <div className="w-1/4 h-4 bg-muted rounded"></div>
                    <div className="w-1/6 h-3 bg-muted rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground">
            Manage your product catalog, inventory, and pricing
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedInventoryProduct}
            onChange={(e) => setSelectedInventoryProduct(e.target.value)}
            className="h-10 min-w-[280px] rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">Choose from inventory product list</option>
            {inventoryProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.sku})
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (!selectedInventoryProduct) return;
              router.push(`/admin/products/${selectedInventoryProduct}`);
            }}
          >
            Add from Inventory
          </Button>
          <Link href="/admin/products/import">
            <Button variant="outline">Import CSV</Button>
          </Link>
          <Link href="/admin/products/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters & Search */}
      <Card>
        <CardHeader>
          <CardTitle>Filters & Search</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search products by name, SKU, or brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            <Button type="submit">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </form>

          <div className="flex flex-wrap gap-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">All Stock</option>
              <option value="in-stock">In Stock</option>
              <option value="low-stock">Low Stock</option>
              <option value="out-of-stock">Out of Stock</option>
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
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="title-asc">Name A-Z</option>
              <option value="title-desc">Name Z-A</option>
              <option value="price-asc">Price Low-High</option>
              <option value="price-desc">Price High-Low</option>
              <option value="stockQuantity-asc">Stock Low-High</option>
              <option value="stockQuantity-desc">Stock High-Low</option>
            </select>
          </div>

          {(searchQuery || statusFilter || categoryFilter || stockFilter) && (
            <div className="flex items-center justify-between">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("");
                  setCategoryFilter("");
                  setStockFilter("");
                  setPage(1);
                }}
              >
                <X className="w-4 h-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedProducts.length > 0 && (
        <Card>
          <CardContent className="p-4 bg-primary/10">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                {selectedProducts.length} product(s) selected
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkStatusUpdate("published")}
                >
                  Publish Selected
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkStatusUpdate("draft")}
                >
                  Draft Selected
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete Selected"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedProducts([])}
                >
                  Clear
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Products Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
            <CardTitle>Products ({total})</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={total === 0 || selectingAllMatching}
                onClick={handleSelectAllMatching}
              >
                {selectingAllMatching ? "Loading…" : `Select all matching (${total})`}
              </Button>
              <div className="text-sm text-muted-foreground">
                Showing {(page - 1) * limit + 1} to{" "}
                {Math.min(page * limit, total)} of {total} products
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">
                  <input
                    ref={selectPageCheckboxRef}
                    type="checkbox"
                    className="h-4 w-4 rounded border-input cursor-pointer accent-primary"
                    title="Select all on this page"
                    checked={allPageSelected}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedProducts((prev) =>
                          Array.from(new Set([...prev, ...pageProductIds]))
                        );
                      } else {
                        setSelectedProducts((prev) => prev.filter((id) => !pageProductIds.includes(id)));
                      }
                    }}
                  />
                </TableHead>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-muted-foreground">No products found</p>
                      <Link href="/admin/products/new">
                        <Button variant="outline" size="sm">
                          <Plus className="w-4 h-4 mr-2" />
                          Add your first product
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                products.map((product) => {
                  const stockStatus = getStockStatus(product);
                  const statusBadge = getStatusBadge(product.status);
                  const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0];

                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <button
                          onClick={() => toggleSelectProduct(product.id)}
                          className="flex items-center justify-center"
                        >
                          {selectedProducts.includes(product.id) ? (
                            <CheckSquare className="w-4 h-4" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 flex-shrink-0">
                            {primaryImage ? (
                              <img
                                src={primaryImage.imageUrl}
                                alt={primaryImage.altText}
                                className="w-12 h-12 object-cover rounded bg-muted"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                                <ImageIcon className="w-4 h-4 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-medium">{product.title}</div>
                            <div className="text-sm text-muted-foreground">{product.slug}</div>
                            {product.brand && (
                              <div className="text-xs text-muted-foreground">{product.brand}</div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                      <TableCell>{product.category?.name || "-"}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            Rs {Number(product.discountedPrice || product.price).toLocaleString()}
                          </div>
                          {product.discountedPrice && (
                            <div className="text-sm text-muted-foreground line-through">
                              Rs {Number(product.price).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={stockStatus.className as any}>
                          {product.stockQuantity} {stockStatus.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusBadge.className as any}>
                          {statusBadge.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Link href={`/admin/products/${product.id}`}>
                            <Button variant="ghost" size="sm" title="View/Edit">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDuplicate(product.id)}
                            title="Duplicate"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(product.id)}
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-border mt-4 pt-4 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Showing {(page - 1) * limit + 1} to{" "}
                {Math.min(page * limit, total)} of {total} products
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="px-3 py-2 text-sm">
                  {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}