"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ImageDropzone from "@/components/admin/ImageDropzone";
import BlogFormBuilder, { BlogSection } from "@/components/admin/BlogFormBuilder";
import SEOManager from "@/components/admin/SEOManager";
import { ArrowLeft, Save, Copy, Eye, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

interface BlogImage {
  url: string;
  altText: string;
}

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams();
  const blogId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [blogCategories, setBlogCategories] = useState<any[]>([]);
  const [featuredImage, setFeaturedImage] = useState<BlogImage | null>(null);
  const [sections, setSections] = useState<BlogSection[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    status: "draft",
    scheduledPublishAt: "",
    isFeatured: false,
    tags: "",
    categoryIds: [] as string[],
    relatedPostIds: [] as string[],
    metaTitle: "",
    metaDescription: "",
  });

  useEffect(() => {
    if (blogId) {
      fetchBlogCategories();
      fetchBlog();
    }
  }, [blogId]);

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

  const fetchBlog = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/blogs/${blogId}`);
      const data = await res.json();
      if (data.success) {
        const blog = data.data;
        // Format scheduledPublishAt for datetime-local input
        const scheduledDate = blog.scheduledPublishAt 
          ? new Date(blog.scheduledPublishAt).toISOString().slice(0, 16)
          : "";

        setFormData({
          title: blog.title || "",
          slug: blog.slug || "",
          excerpt: blog.excerpt || "",
          status: blog.status || "draft",
          scheduledPublishAt: scheduledDate,
          isFeatured: blog.isFeatured || false,
          tags: Array.isArray(blog.tags) ? blog.tags.join(", ") : "",
          categoryIds: blog.categories?.map((c: any) => c.category.id) || [],
          relatedPostIds: Array.isArray(blog.relatedPostIds) ? blog.relatedPostIds : [],
          metaTitle: blog.metaTitle || "",
          metaDescription: blog.metaDescription || "",
        });
        
        // Try to parse sections from content (JSON), fallback to empty array
        try {
          const parsed = JSON.parse(blog.content || "[]");
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSections(parsed);
          } else {
            setSections([]);
          }
        } catch {
          // If not JSON, it's old HTML content - start with empty sections
          setSections([]);
        }
        
        if (blog.featuredImage) {
          setFeaturedImage({ url: blog.featuredImage, altText: blog.title || "" });
        }
      } else {
        alert("Blog not found");
        router.push("/admin/blogs");
      }
    } catch (error) {
      console.error("Failed to fetch blog:", error);
      alert("Failed to fetch blog");
      router.push("/admin/blogs");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleCategoryChange = (categoryId: string) => {
    setFormData((prev) => {
      const categoryIds = prev.categoryIds.includes(categoryId)
        ? prev.categoryIds.filter((id) => id !== categoryId)
        : [...prev.categoryIds, categoryId];
      return { ...prev, categoryIds };
    });
  };

  const handleImageAdd = (url: string, altText?: string) => {
    setFeaturedImage({ url, altText: altText || "" });
  };

  const handleRemoveImage = () => {
    setFeaturedImage(null);
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    try {
      const payload: any = {
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        status: formData.status,
        sections: sections.length > 0 ? sections : undefined,
      };

      // Only include optional fields if they have values
      if (formData.excerpt?.trim()) {
        payload.excerpt = formData.excerpt.trim();
      } else {
        payload.excerpt = null;
      }
      if (featuredImage?.url) {
        payload.featuredImage = featuredImage.url;
      } else {
        payload.featuredImage = null;
      }
      if (formData.categoryIds.length > 0) {
        payload.categoryIds = formData.categoryIds;
      } else {
        payload.categoryIds = [];
      }
      if (formData.scheduledPublishAt) {
        payload.scheduledPublishAt = new Date(formData.scheduledPublishAt).toISOString();
      } else {
        payload.scheduledPublishAt = null;
      }
      payload.isFeatured = formData.isFeatured;
      if (formData.tags?.trim()) {
        payload.tags = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
      } else {
        payload.tags = [];
      }
      if (formData.relatedPostIds.length > 0) {
        payload.relatedPostIds = formData.relatedPostIds;
      } else {
        payload.relatedPostIds = [];
      }
      if (formData.metaTitle?.trim()) {
        payload.metaTitle = formData.metaTitle.trim();
      } else {
        payload.metaTitle = null;
      }
      if (formData.metaDescription?.trim()) {
        payload.metaDescription = formData.metaDescription.trim();
      } else {
        payload.metaDescription = null;
      }

      const res = await fetch(`/api/v1/admin/blogs/${blogId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        alert("Blog updated successfully!");
        fetchBlog();
      } else {
        if (data.errors) {
          const newErrors: Record<string, string> = {};
          data.errors.forEach((err: any) => {
            newErrors[err.path.join(".")] = err.message;
          });
          setErrors(newErrors);
        } else {
          alert(data.message || "Failed to update blog");
        }
      }
    } catch (error) {
      console.error("Error updating blog:", error);
      alert("Failed to update blog");
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async () => {
    if (!confirm("Are you sure you want to duplicate this blog?")) return;

    try {
      const res = await fetch(`/api/v1/admin/blogs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${formData.title} (Copy)`,
          slug: `${formData.slug}-copy-${Date.now()}`,
          excerpt: formData.excerpt,
          sections: sections.length > 0 ? sections : [],
          featuredImage: featuredImage?.url || null,
          status: "draft",
          categoryIds: formData.categoryIds,
          metaTitle: formData.metaTitle,
          metaDescription: formData.metaDescription,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("Blog duplicated successfully! Redirecting to the new blog...");
        router.push(`/admin/blogs/${data.data.id}`);
      } else {
        alert(data.message || "Failed to duplicate blog");
      }
    } catch (error) {
      console.error("Failed to duplicate blog:", error);
      alert("Failed to duplicate blog");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-muted-foreground">Loading blog...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/admin/blogs">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Edit Blog</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDuplicate}
            title="Duplicate Blog"
          >
            <Copy className="w-4 h-4 mr-2" />
            Duplicate
          </Button>
          {formData.slug && (
            <Link href={`/blogs/${formData.slug}${formData.status !== "published" ? "?preview=true" : ""}`} target="_blank">
              <Button variant="outline" size="sm" title="Preview Blog">
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
            </Link>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className={cn(errors.title && "border-destructive")}
                />
                {errors.title && (
                  <p className="text-sm text-destructive">{errors.title}</p>
                )}
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="excerpt">Excerpt</Label>
                <Textarea
                  id="excerpt"
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Brief description of the blog post..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, status: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="scheduledPublishAt">Schedule Publish (Optional)</Label>
                <Input
                  id="scheduledPublishAt"
                  name="scheduledPublishAt"
                  type="datetime-local"
                  value={formData.scheduledPublishAt}
                  onChange={handleChange}
                />
                <p className="text-xs text-muted-foreground">
                  Leave empty to publish immediately when status is set to "Published"
                </p>
              </div>

              <div className="space-y-2 flex items-center gap-2 pt-6">
                <input
                  type="checkbox"
                  id="isFeatured"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                  className="w-4 h-4"
                />
                <Label htmlFor="isFeatured" className="cursor-pointer">
                  Featured Post
                </Label>
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="Enter tags separated by commas (e.g., technology, web development, tutorial)"
                />
                <p className="text-xs text-muted-foreground">
                  Separate multiple tags with commas
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Builder */}
        <Card>
          <CardHeader>
            <CardTitle>Content Builder</CardTitle>
          </CardHeader>
          <CardContent>
            <BlogFormBuilder sections={sections} onChange={setSections} />
          </CardContent>
        </Card>

        {/* Featured Image */}
        <Card>
          <CardHeader>
            <CardTitle>Featured Image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!featuredImage ? (
              <ImageDropzone
                onImageAdd={handleImageAdd}
                multiple={false}
                maxImages={1}
                currentImageCount={0}
                uploadDirectory="blogs"
                recommendedDimensions={{
                  width: 1200,
                  height: 630,
                  label: "Blog Featured Image (16:9 aspect ratio recommended for social sharing)"
                }}
              />
            ) : (
              <div className="space-y-4">
                <div className="relative border border-border rounded-lg p-4">
                  <div className="relative">
                    <img
                      src={featuredImage.url}
                      alt={featuredImage.altText || "Featured image"}
                      className="w-full h-64 object-cover rounded mb-2"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext fill='%23999' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3EInvalid Image%3C/text%3E%3C/svg%3E";
                      }}
                      onLoad={(e) => {
                        const img = e.target as HTMLImageElement;
                        const dimensions = `${img.naturalWidth} × ${img.naturalHeight}px`;
                        const dimensionInfo = document.getElementById(`featured-image-dimensions-edit`);
                        if (dimensionInfo) {
                          dimensionInfo.textContent = dimensions;
                        }
                      }}
                    />
                    <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                      <span id="featured-image-dimensions-edit">Loading...</span>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    Recommended: 1200 × 630px (16:9 aspect ratio)
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="w-full mt-2"
                    onClick={handleRemoveImage}
                  >
                    Remove Image
                  </Button>
                </div>
                <ImageDropzone
                  onImageAdd={handleImageAdd}
                  multiple={false}
                  maxImages={1}
                  currentImageCount={1}
                  uploadDirectory="blogs"
                  recommendedDimensions={{
                    width: 1200,
                    height: 630,
                    label: "Blog Featured Image (16:9 aspect ratio recommended for social sharing)"
                  }}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5" />
              Categories
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {blogCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No categories available.{" "}
                <Link href="/admin/blog-categories" className="text-primary hover:underline">
                  Create one
                </Link>
              </p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {blogCategories.map((category) => (
                  <label
                    key={category.id}
                    className={cn(
                      "flex items-center space-x-2 cursor-pointer p-3 rounded-lg border-2 transition-all",
                      formData.categoryIds.includes(category.id)
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50 hover:bg-muted/50"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={formData.categoryIds.includes(category.id)}
                      onChange={() => handleCategoryChange(category.id)}
                      className="rounded w-4 h-4"
                    />
                    <span className="text-sm font-medium">{category.name}</span>
                  </label>
                ))}
              </div>
            )}
            {formData.categoryIds.length > 0 && (
              <div className="pt-2 border-t">
                <p className="text-sm text-muted-foreground">
                  {formData.categoryIds.length} categor{formData.categoryIds.length === 1 ? "y" : "ies"} selected
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* SEO Manager */}
        <SEOManager
          title={formData.metaTitle || formData.title}
          description={formData.metaDescription || formData.excerpt}
          slug={formData.slug}
          featuredImage={featuredImage?.url}
          onTitleChange={(value) => setFormData((prev) => ({ ...prev, metaTitle: value }))}
          onDescriptionChange={(value) => setFormData((prev) => ({ ...prev, metaDescription: value }))}
          onSlugChange={(value) => setFormData((prev) => ({ ...prev, slug: value }))}
        />

        {/* Actions */}
        <div className="flex gap-4 justify-end">
          <Link href="/admin/blogs">
            <Button type="button" variant="outline">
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
