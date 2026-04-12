"use client";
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
  Image as ImageIcon,
  Copy,
  Eye,
  Filter,
  X,
  Calendar,
  User,
  Eye as EyeIcon,
  Star,
  Clock,
  MoreVertical,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  featuredImage?: string;
  status: string;
  views: number;
  readingTime?: number;
  isFeatured?: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt?: string;
  author?: {
    id: string;
    email: string;
    fullName?: string;
  };
  categories?: Array<{
    category: {
      id: string;
      name: string;
    };
  }>;
}

export default function AdminBlogs() {
  const router = useRouter();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [blogCategories, setBlogCategories] = useState<any[]>([]);
  const [authors, setAuthors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlogs, setSelectedBlogs] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [authorFilter, setAuthorFilter] = useState<string>("");
  const [featuredFilter, setFeaturedFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [minViews, setMinViews] = useState<string>("");
  const [maxViews, setMaxViews] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [publishedDateFrom, setPublishedDateFrom] = useState<string>("");
  const [publishedDateTo, setPublishedDateTo] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [editingBlog, setEditingBlog] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<{
    title?: string;
    status?: string;
  }>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    fetchBlogCategories();
    fetchAuthors();
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [page, searchQuery, statusFilter, categoryFilter, authorFilter, featuredFilter, sortBy, sortOrder, minViews, maxViews, dateFrom, dateTo, publishedDateFrom, publishedDateTo]);

  const fetchBlogCategories = async () => {
    try {
      const res = await fetch("/api/v1/admin/blog-categories");
      const data = await res.json();
      if (data.success) {
        setBlogCategories(data.data.data || data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch blog categories", error);
    }
  };

  const fetchAuthors = async () => {
    try {
      // Fetch all users and filter for admin/staff on client side
      const res = await fetch("/api/v1/admin/users?limit=1000");
      const data = await res.json();
      if (data.success) {
        const allUsers = data.data.data || data.data || [];
        const adminStaff = allUsers.filter((user: any) => 
          user.role === "admin" || user.role === "staff"
        );
        setAuthors(adminStaff);
      }
    } catch (error) {
      console.error("Failed to fetch authors", error);
    }
  };

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(searchQuery && { search: searchQuery }),
        ...(statusFilter && { status: statusFilter }),
        ...(categoryFilter && { categoryId: categoryFilter }),
        ...(authorFilter && { authorId: authorFilter }),
        ...(featuredFilter && { isFeatured: featuredFilter }),
        ...(sortBy && { sortBy }),
        ...(sortOrder && { sortOrder }),
        ...(minViews && { minViews }),
        ...(maxViews && { maxViews }),
        ...(dateFrom && { dateFrom }),
        ...(dateTo && { dateTo }),
        ...(publishedDateFrom && { publishedDateFrom }),
        ...(publishedDateTo && { publishedDateTo }),
      });

      const res = await fetch(`/api/v1/admin/blogs?${params}`);
      const data = await res.json();
      if (data.success) {
        setBlogs(data.data.data || data.data);
        setTotalPages(data.data.pagination?.totalPages || 1);
        setTotal(data.data.pagination?.total || data.data.length || 0);
      }
    } catch (error) {
      console.error("Failed to fetch blogs", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchBlogs();
  };

  const handleQuickEdit = (blog: Blog) => {
    setEditingBlog(blog.id);
    setEditValues({ title: blog.title, status: blog.status });
  };

  const handleQuickEditSave = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/admin/blogs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editValues),
      });
      const data = await res.json();
      if (data.success) {
        setEditingBlog(null);
        setEditValues({});
        fetchBlogs();
      } else {
        alert(data.message || "Failed to update blog");
      }
    } catch (error) {
      alert("Failed to update blog");
    }
  };

  const handleQuickEditCancel = () => {
    setEditingBlog(null);
    setEditValues({});
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog?")) return;

    try {
      const res = await fetch(`/api/v1/admin/blogs/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchBlogs();
        setSelectedBlogs(selectedBlogs.filter((b) => b !== id));
      } else {
        alert(data.message || "Failed to delete blog");
      }
    } catch (error) {
      alert("Failed to delete blog");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedBlogs.length === 0) return;
    setDeleting(true);
    try {
      await Promise.all(
        selectedBlogs.map((id) =>
          fetch(`/api/v1/admin/blogs/${id}`, { method: "DELETE" })
        )
      );
      setSelectedBlogs([]);
      setShowDeleteModal(false);
      fetchBlogs();
    } catch (error) {
      alert("Failed to delete blogs");
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkStatusUpdate = async (status: string) => {
    if (selectedBlogs.length === 0) return;
    try {
      await Promise.all(
        selectedBlogs.map((id) =>
          fetch(`/api/v1/admin/blogs/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
          })
        )
      );
      setSelectedBlogs([]);
      fetchBlogs();
    } catch (error) {
      alert("Failed to update blogs");
    }
  };

  const handleToggleFeatured = async (id: string, currentFeatured: boolean) => {
    try {
      const res = await fetch(`/api/v1/admin/blogs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !currentFeatured }),
      });
      const data = await res.json();
      if (data.success) {
        fetchBlogs();
      } else {
        alert(data.message || "Failed to update blog");
      }
    } catch (error) {
      alert("Failed to update blog");
    }
  };

  const handleDuplicate = async (id: string) => {
    if (!confirm("Are you sure you want to duplicate this blog?")) return;

    try {
      const blog = blogs.find((b) => b.id === id);
      if (!blog) return;

      const res = await fetch(`/api/v1/admin/blogs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${blog.title} (Copy)`,
          slug: `${blog.slug}-copy-${Date.now()}`,
          excerpt: blog.excerpt,
          content: "", // Will need to fetch full content
          featuredImage: blog.featuredImage,
          status: "draft",
          categoryIds: blog.categories?.map((c) => c.category.id) || [],
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("Blog duplicated successfully! Redirecting to edit page...");
        router.push(`/admin/blogs/${data.data.id}`);
      } else {
        alert(data.message || "Failed to duplicate blog");
      }
    } catch (error) {
      alert("Failed to duplicate blog");
    }
  };

  const handlePublish = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/admin/blogs/${id}/publish`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        fetchBlogs();
      } else {
        alert(data.message || "Failed to publish blog");
      }
    } catch (error) {
      alert("Failed to publish blog");
    }
  };

  const handleUnpublish = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/admin/blogs/${id}/unpublish`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        fetchBlogs();
      } else {
        alert(data.message || "Failed to unpublish blog");
      }
    } catch (error) {
      alert("Failed to unpublish blog");
    }
  };

  const toggleSelectBlog = (id: string) => {
    setSelectedBlogs((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedBlogs.length === blogs.length) {
      setSelectedBlogs([]);
    } else {
      setSelectedBlogs(blogs.map((b) => b.id));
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

  const hasActiveFilters = searchQuery || statusFilter || categoryFilter || authorFilter || featuredFilter || minViews || maxViews || dateFrom || dateTo || publishedDateFrom || publishedDateTo;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Blogs</h1>
        <Link href="/admin/blogs/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add New Blog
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
                  placeholder="Search blogs..."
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
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Categories</option>
                {blogCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <select
                value={authorFilter}
                onChange={(e) => {
                  setAuthorFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Authors</option>
                {authors.map((author) => (
                  <option key={author.id} value={author.id}>
                    {author.fullName || author.email}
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
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
                <option value="title-asc">Title A-Z</option>
                <option value="title-desc">Title Z-A</option>
                <option value="views-desc">Most Views</option>
                <option value="views-asc">Least Views</option>
                <option value="publishedAt-desc">Recently Published</option>
                <option value="readingTime-asc">Shortest Read</option>
                <option value="readingTime-desc">Longest Read</option>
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
                      setStatusFilter("");
                      setCategoryFilter("");
                      setAuthorFilter("");
                      setFeaturedFilter("");
                      setMinViews("");
                      setMaxViews("");
                      setDateFrom("");
                      setDateTo("");
                      setPublishedDateFrom("");
                      setPublishedDateTo("");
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
                    <Label className="text-sm font-medium">Featured</Label>
                    <select
                      value={featuredFilter}
                      onChange={(e) => {
                        setFeaturedFilter(e.target.value);
                        setPage(1);
                      }}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">All</option>
                      <option value="true">Featured Only</option>
                      <option value="false">Not Featured</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Views Range</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={minViews}
                        onChange={(e) => {
                          setMinViews(e.target.value);
                          setPage(1);
                        }}
                        min="0"
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={maxViews}
                        onChange={(e) => {
                          setMaxViews(e.target.value);
                          setPage(1);
                        }}
                        min="0"
                      />
                    </div>
                  </div>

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

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Published Date Range</Label>
                    <div className="flex gap-2">
                      <Input
                        type="date"
                        value={publishedDateFrom}
                        onChange={(e) => {
                          setPublishedDateFrom(e.target.value);
                          setPage(1);
                        }}
                      />
                      <Input
                        type="date"
                        value={publishedDateTo}
                        onChange={(e) => {
                          setPublishedDateTo(e.target.value);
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
          {selectedBlogs.length > 0 && (
            <div className="mt-4 p-4 bg-primary/10 rounded-lg flex items-center justify-between">
              <span className="text-sm text-primary font-medium">
                {selectedBlogs.length} blog(s) selected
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
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkStatusUpdate("archived")}
                >
                  Archive Selected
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
                  onClick={() => setSelectedBlogs([])}
                >
                  Clear
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Blogs Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">
              Loading blogs...
            </div>
          ) : blogs.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No blogs found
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
                        {selectedBlogs.length === blogs.length ? (
                          <CheckSquare className="w-4 h-4" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Categories</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Reading Time</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-12">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {blogs.map((blog) => (
                    <TableRow key={blog.id}>
                      <TableCell>
                        <button
                          onClick={() => toggleSelectBlog(blog.id)}
                          className="flex items-center justify-center"
                        >
                          {selectedBlogs.includes(blog.id) ? (
                            <CheckSquare className="w-4 h-4" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </TableCell>
                      <TableCell>
                        <div className="relative">
                          {blog.featuredImage ? (
                            <img
                              src={blog.featuredImage}
                              alt={blog.title}
                              className="w-16 h-16 object-cover rounded"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = "/logo.png";
                              }}
                            />
                          ) : (
                            <div className="w-16 h-16 bg-muted rounded flex items-center justify-center">
                              <ImageIcon className="w-4 h-4 text-muted-foreground" />
                            </div>
                          )}
                          {blog.isFeatured && (
                            <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-1">
                              <Star className="w-3 h-3 text-white fill-white" />
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs min-w-[200px]">
                        {editingBlog === blog.id ? (
                          <div className="flex flex-col gap-1">
                            <Input
                              type="text"
                              value={editValues.title || ""}
                              onChange={(e) =>
                                setEditValues({ ...editValues, title: e.target.value })
                              }
                              className="w-full"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleQuickEditSave(blog.id);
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
                                onClick={() => handleQuickEditSave(blog.id)}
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
                            className="font-medium truncate cursor-pointer hover:bg-muted/50 p-1 rounded text-left w-full"
                            onClick={() => handleQuickEdit(blog)}
                            title="Click to edit"
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleQuickEdit(blog);
                              }
                            }}
                          >
                            {blog.title}
                            {blog.isFeatured && (
                              <Badge variant="outline" className="ml-2 text-xs">
                                <Star className="w-3 h-3 mr-1 fill-yellow-500 text-yellow-500" />
                                Featured
                              </Badge>
                            )}
                          </button>
                        )}
                        {blog.excerpt && (
                          <div className="text-sm text-muted-foreground truncate mt-1">
                            {blog.excerpt}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span className="text-sm">
                            {blog.author?.fullName || blog.author?.email || "-"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {blog.categories && blog.categories.length > 0 ? (
                            blog.categories.slice(0, 2).map((cat) => (
                              <Badge key={cat.category.id} variant="outline" className="text-xs">
                                {cat.category.name}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                          )}
                          {blog.categories && blog.categories.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{blog.categories.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {editingBlog === blog.id ? (
                          <select
                            value={editValues.status || ""}
                            onChange={(e) =>
                              setEditValues({ ...editValues, status: e.target.value })
                            }
                            className="w-32 h-9 rounded-md border border-input bg-background px-2 py-1 text-sm"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleQuickEditSave(blog.id);
                              } else if (e.key === "Escape") {
                                handleQuickEditCancel();
                              }
                            }}
                          >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                          </select>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickEdit(blog)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleQuickEdit(blog);
                              }
                            }}
                            title="Click to edit"
                            className="cursor-pointer"
                          >
                            <Badge
                              variant={getStatusVariant(blog.status) as any}
                              className="hover:opacity-80"
                            >
                              {blog.status}
                            </Badge>
                          </button>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <EyeIcon className="w-3 h-3 text-muted-foreground" />
                          <span className="text-sm">{blog.views}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {blog.readingTime ? (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span>{blog.readingTime} min</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>Created: {new Date(blog.createdAt).toLocaleDateString()}</span>
                          </div>
                          {blog.publishedAt && (
                            <div className="text-xs">
                              Published: {new Date(blog.publishedAt).toLocaleDateString()}
                            </div>
                          )}
                        </div>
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
                              setOpenMenuId(openMenuId === blog.id ? null : blog.id);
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
                    {Math.min(page * limit, total)} of {total} blogs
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

      {/* Dropdown Menu Portal - Rendered outside table to avoid overflow clipping */}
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
              {blogs
                .filter((b) => b.id === openMenuId)
                .map((blog) => (
                  <div key={blog.id}>
                    <Link href={`/admin/blogs/${blog.id}`}>
                      <button
                        className="w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center gap-2"
                        onClick={() => {
                          setOpenMenuId(null);
                          setMenuPosition(null);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </button>
                    </Link>
                    <button
                      className="w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center gap-2"
                      onClick={() => {
                        handleToggleFeatured(blog.id, blog.isFeatured || false);
                        setOpenMenuId(null);
                        setMenuPosition(null);
                      }}
                    >
                      <Star className={cn("w-4 h-4", blog.isFeatured && "fill-yellow-500 text-yellow-500")} />
                      {blog.isFeatured ? "Unfeature" : "Feature"}
                    </button>
                    <button
                      className="w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center gap-2"
                      onClick={() => {
                        handleDuplicate(blog.id);
                        setOpenMenuId(null);
                        setMenuPosition(null);
                      }}
                    >
                      <Copy className="w-4 h-4" />
                      Duplicate
                    </button>
                    {blog.slug && (
                      <Link href={`/blogs/${blog.slug}${blog.status !== "published" ? "?preview=true" : ""}`} target="_blank">
                        <button
                          className="w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center gap-2"
                          onClick={() => {
                            setOpenMenuId(null);
                            setMenuPosition(null);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                          Preview
                        </button>
                      </Link>
                    )}
                    {blog.status === "draft" && (
                      <button
                        className="w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center gap-2"
                        onClick={() => {
                          handlePublish(blog.id);
                          setOpenMenuId(null);
                          setMenuPosition(null);
                        }}
                      >
                        <span className="w-4 h-4 flex items-center justify-center">📢</span>
                        Publish
                      </button>
                    )}
                    {blog.status === "published" && (
                      <button
                        className="w-full text-left px-4 py-2 text-sm hover:bg-muted flex items-center gap-2"
                        onClick={() => {
                          handleUnpublish(blog.id);
                          setOpenMenuId(null);
                          setMenuPosition(null);
                        }}
                      >
                        <span className="w-4 h-4 flex items-center justify-center">🔒</span>
                        Unpublish
                      </button>
                    )}
                    <div className="border-t border-border my-1" />
                    <button
                      className="w-full text-left px-4 py-2 text-sm hover:bg-destructive/10 text-destructive flex items-center gap-2"
                      onClick={() => {
                        handleDelete(blog.id);
                        setOpenMenuId(null);
                        setMenuPosition(null);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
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
                Are you sure you want to delete {selectedBlogs.length} blog(s)?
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
