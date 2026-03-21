import Link from "next/link";
import { prisma } from "@/lib/db/client";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";

export default async function AdminProducts() {
  const products = await prisma.product.findMany({
    include: {
      category: {
        select: {
          name: true,
        },
      },
      images: {
        where: {
          isPrimary: true,
        },
        take: 1,
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
  discountedPrice?: number;
  stockQuantity: number;
  status: string;
  category?: {
    id: string;
    name: string;
  };
  images?: Array<{
    id: string;
    imageUrl: string;
    isPrimary: boolean;
  }>;
}

export default function AdminProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [minStock, setMinStock] = useState<string>("");
  const [maxStock, setMaxStock] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<{
    price?: string;
    stock?: string;
    status?: string;
  }>({});

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, searchQuery, statusFilter, categoryFilter, sortBy, sortOrder, minPrice, maxPrice, minStock, maxStock, dateFrom, dateTo]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/v1/admin/categories");
      const data = await res.json();
      if (data.success) {
        // Handle both paginated and non-paginated responses
        setCategories(data.data.data || data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(searchQuery && { search: searchQuery }),
        ...(statusFilter && { status: statusFilter }),
        ...(categoryFilter && { categoryId: categoryFilter }),
        ...(sortBy && { sortBy }),
        ...(sortOrder && { sortOrder }),
        ...(minPrice && { minPrice }),
        ...(maxPrice && { maxPrice }),
        ...(minStock && { minStock }),
        ...(maxStock && { maxStock }),
        ...(dateFrom && { dateFrom }),
        ...(dateTo && { dateTo }),
      });

      const res = await fetch(`/api/v1/admin/products?${params}`);
      const data = await res.json();
        if (data.success) {
          setProducts(data.data.data);
        setTotalPages(data.data.pagination?.totalPages || 1);
        setTotal(data.data.pagination?.total || 0);
        }
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
        setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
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

  const handleDuplicate = async (id: string) => {
    if (!confirm("Are you sure you want to duplicate this product?")) return;
    
    try {
      const res = await fetch(`/api/v1/admin/products/${id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        alert("Product duplicated successfully!");
        fetchProducts();
      } else {
        alert(data.message || "Failed to duplicate product");
      }
    } catch (error) {
      alert("Failed to duplicate product");
    }
  };

  const handleQuickEdit = (product: Product) => {
    setEditingProduct(product.id);
    setEditValues({
      price: product.price?.toString() || "",
      stock: product.stockQuantity?.toString() || "",
      status: product.status,
    });
  };

  const handleQuickEditSave = async (id: string) => {
    try {
      const payload: any = {};
      if (editValues.price !== undefined) {
        payload.price = parseFloat(editValues.price);
      }
      if (editValues.stock !== undefined) {
        payload.stockQuantity = parseInt(editValues.stock);
      }
      if (editValues.status !== undefined) {
        payload.status = editValues.status;
      }

      const res = await fetch(`/api/v1/admin/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setEditingProduct(null);
        setEditValues({});
        fetchProducts();
      } else {
        alert(data.message || "Failed to update product");
      }
    } catch (error) {
      alert("Failed to update product");
    }
  };

  const handleQuickEditCancel = () => {
    setEditingProduct(null);
    setEditValues({});
  };

  const handleBulkDelete = async () => {
    if (selectedProducts.length === 0) return;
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

  const toggleSelectProduct = (id: string) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map((p) => p.id));
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "published":
        return "success";
      case "archived":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Products</h1>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
          Add New Product
          </Button>
        </Link>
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
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </Select>
              <Select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">View All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
              <Select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [by, order] = e.target.value.split("-");
                  setSortBy(by);
                  setSortOrder(order as "asc" | "desc");
                }}
              >
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
                <option value="title-asc">Title A-Z</option>
                <option value="title-desc">Title Z-A</option>
                <option value="price-asc">Price Low-High</option>
                <option value="price-desc">Price High-Low</option>
              </Select>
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
                {(minPrice || maxPrice || minStock || maxStock || dateFrom || dateTo) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setMinPrice("");
                      setMaxPrice("");
                      setMinStock("");
                      setMaxStock("");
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Price Range (NPR)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={minPrice}
                        onChange={(e) => {
                          setMinPrice(e.target.value);
                          setPage(1);
                        }}
                        step="0.01"
                        min="0"
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={maxPrice}
                        onChange={(e) => {
                          setMaxPrice(e.target.value);
                          setPage(1);
                        }}
                        step="0.01"
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Stock Range</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={minStock}
                        onChange={(e) => {
                          setMinStock(e.target.value);
                          setPage(1);
                        }}
                        min="0"
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={maxStock}
                        onChange={(e) => {
                          setMaxStock(e.target.value);
                          setPage(1);
                        }}
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Date Range</Label>
                    <div className="flex gap-2">
                      <Input
                        type="date"
                        placeholder="From"
                        value={dateFrom}
                        onChange={(e) => {
                          setDateFrom(e.target.value);
                          setPage(1);
                        }}
                      />
                      <Input
                        type="date"
                        placeholder="To"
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
          {selectedProducts.length > 0 && (
            <div className="mt-4 p-4 bg-primary/10 rounded-lg flex items-center justify-between">
              <span className="text-sm text-primary font-medium">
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
                  onClick={() => setShowDeleteModal(true)}
                >
                  Delete Selected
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
          )}
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No products found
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
                        {selectedProducts.length === products.length ? (
                          <CheckSquare className="w-4 h-4" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
            {products.map((product) => (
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
                        {product.images && product.images.length > 0 ? (
                          <img
                            src={
                              product.images.find((img) => img.isPrimary)
                                ?.imageUrl || product.images[0].imageUrl
                            }
                            alt={product.title}
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                            <ImageIcon className="w-4 h-4 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                  {product.sku}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {product.title}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {product.category?.name || "-"}
                      </TableCell>
                      <TableCell>
                        {editingProduct === product.id ? (
                          <div className="flex flex-col gap-1">
                            <Input
                              type="number"
                              value={editValues.price || ""}
                              onChange={(e) =>
                                setEditValues({ ...editValues, price: e.target.value })
                              }
                              step="0.01"
                              min="0"
                              className="w-24"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleQuickEditSave(product.id);
                                } else if (e.key === "Escape") {
                                  handleQuickEditCancel();
                                }
                              }}
                            />
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleQuickEditSave(product.id)}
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
                          <div
                            className="flex flex-col cursor-pointer hover:bg-muted/50 p-1 rounded"
                            onClick={() => handleQuickEdit(product)}
                            title="Click to edit"
                          >
                            {product.discountedPrice ? (
                              <>
                                <span className="font-medium text-primary">
                                  NPR {Number(product.discountedPrice).toLocaleString()}
                                </span>
                                <span className="text-sm text-muted-foreground line-through">
                                  NPR {Number(product.price).toLocaleString()}
                                </span>
                              </>
                            ) : (
                              <span className="font-medium">
                                NPR {Number(product.price).toLocaleString()}
                              </span>
                            )}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {editingProduct === product.id ? (
                          <div className="flex flex-col gap-1">
                            <Input
                              type="number"
                              value={editValues.stock || ""}
                              onChange={(e) =>
                                setEditValues({ ...editValues, stock: e.target.value })
                              }
                              min="0"
                              className="w-20"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleQuickEditSave(product.id);
                                } else if (e.key === "Escape") {
                                  handleQuickEditCancel();
                                }
                              }}
                            />
                          </div>
                        ) : (
                          <span
                            className={cn(
                              "font-medium cursor-pointer hover:bg-muted/50 p-1 rounded",
                              product.stockQuantity <= 0
                                ? "text-destructive"
                                : product.stockQuantity <= 10
                                ? "text-yellow-600"
                                : "text-foreground"
                            )}
                            onClick={() => handleQuickEdit(product)}
                            title="Click to edit"
                          >
                            {product.stockQuantity}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {editingProduct === product.id ? (
                          <Select
                            value={editValues.status || ""}
                            onChange={(e) =>
                              setEditValues({ ...editValues, status: e.target.value })
                            }
                            className="w-32"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleQuickEditSave(product.id);
                              } else if (e.key === "Escape") {
                                handleQuickEditCancel();
                              }
                            }}
                          >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                          </Select>
                        ) : (
                          <Badge
                            variant={getStatusVariant(product.status) as any}
                            className="cursor-pointer hover:opacity-80"
                            onClick={() => handleQuickEdit(product)}
                            title="Click to edit"
                          >
                            {product.status}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/admin/products/${product.id}`}>
                            <Button variant="ghost" size="sm" title="Edit">
                              <Edit className="w-4 h-4" />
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
                          {product.status === "published" && (
                            <Link
                              href={`/products/${product.slug || product.id}`}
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
                            onClick={() => {
                              if (
                                confirm(
                                  "Are you sure you want to delete this product?"
                                )
                              ) {
                                handleDelete(product.id);
                              }
                            }}
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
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
                    {Math.min(page * limit, total)} of {total} products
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
                Are you sure you want to delete {selectedProducts.length}{" "}
                product(s)? This action cannot be undone.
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
