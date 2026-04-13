"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ImageDropzone from "@/components/admin/ImageDropzone";
import { ArrowLeft, Save, Copy, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryImage {
  url: string;
  altText: string;
}

export default function EditCategoryPage() {
  const router = useRouter();
  const params = useParams();
  const categoryId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [image, setImage] = useState<CategoryImage | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    parentId: "",
    displayOrder: "0",
    isActive: "true",
    isPopular: "false",
  });

  useEffect(() => {
    if (categoryId) {
      fetchCategories();
      fetchCategory();
    }
  }, [categoryId]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/v1/admin/categories?limit=1000");
      const data = await res.json();
      if (data.success) {
        // Handle both paginated and non-paginated responses
        setCategories(data.data.data || data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  };

  const fetchCategory = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/categories/${categoryId}`);
      const data = await res.json();
      if (data.success) {
        const category = data.data;
        setFormData({
          name: category.name || "",
          slug: category.slug || "",
          description: category.description || "",
          parentId: category.parentId || "",
          displayOrder: category.displayOrder?.toString() || "0",
          isActive: category.isActive?.toString() || "true",
          isPopular: category.isPopular ? "true" : "false",
        });
        if (category.imageUrl) {
          setImage({ url: category.imageUrl, altText: category.name || "" });
        }
      } else {
        alert("Category not found");
        router.push("/admin/categories");
      }
    } catch (error) {
      console.error("Failed to fetch category:", error);
      alert("Failed to fetch category");
      router.push("/admin/categories");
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

  const handleImageAdd = (url: string, altText?: string) => {
    setImage({ url, altText: altText || "" });
  };

  const handleRemoveImage = () => {
    setImage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    try {
      const payload: any = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        displayOrder: parseInt(formData.displayOrder) || 0,
        isActive: formData.isActive === "true",
        isPopular: formData.isPopular === "true",
      };

      // Only include optional fields if they have values
      if (formData.description?.trim()) {
        payload.description = formData.description.trim();
      } else {
        payload.description = null;
      }
      if (formData.parentId) {
        payload.parentId = formData.parentId;
      } else {
        payload.parentId = null;
      }
      if (image?.url) {
        payload.imageUrl = image.url;
      } else {
        payload.imageUrl = null;
      }

      const res = await fetch(`/api/v1/admin/categories/${categoryId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        alert("Category updated successfully!");
        fetchCategory();
      } else {
        if (data.errors) {
          const newErrors: Record<string, string> = {};
          data.errors.forEach((err: any) => {
            newErrors[err.path.join(".")] = err.message;
          });
          setErrors(newErrors);
        } else {
          alert(data.message || "Failed to update category");
        }
      }
    } catch (error) {
      console.error("Error updating category:", error);
      alert("Failed to update category");
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async () => {
    if (!confirm("Are you sure you want to duplicate this category?")) return;

    try {
      const res = await fetch(`/api/v1/admin/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${formData.name} (Copy)`,
          slug: `${formData.slug}-copy-${Date.now()}`,
          description: formData.description,
          parentId: formData.parentId || null,
          imageUrl: image?.url || null,
          displayOrder: parseInt(formData.displayOrder) || 0,
          isActive: false,
          isPopular: false,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("Category duplicated successfully! Redirecting to the new category...");
        router.push(`/admin/categories/${data.data.id}`);
      } else {
        alert(data.message || "Failed to duplicate category");
      }
    } catch (error) {
      console.error("Failed to duplicate category:", error);
      alert("Failed to duplicate category");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-muted-foreground">Loading category...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/admin/categories">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Edit Category</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDuplicate}
            title="Duplicate Category"
          >
            <Copy className="w-4 h-4 mr-2" />
            Duplicate
          </Button>
          {formData.slug && (
            <Link
              href={`/shop-with-sidebar?category=${encodeURIComponent(formData.slug)}`}
              target="_blank"
            >
              <Button variant="outline" size="sm" title="Preview Category">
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
                <Label htmlFor="name">
                  Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className={cn(errors.name && "border-destructive")}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name}</p>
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
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="parentId">Parent Category</Label>
                <select
                  id="parentId"
                  name="parentId"
                  value={formData.parentId}
                  onChange={handleChange}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">No Parent (Top Level)</option>
                  {categories
                    .filter((cat) => cat.id !== categoryId)
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input
                  id="displayOrder"
                  name="displayOrder"
                  type="number"
                  value={formData.displayOrder}
                  onChange={handleChange}
                  min="0"
                />
                <p className="text-xs text-muted-foreground">
                  Lower numbers appear first
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="isActive">Status</Label>
                <select
                  id="isActive"
                  name="isActive"
                  value={formData.isActive}
                  onChange={handleChange}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="isPopular">Popular on home</Label>
                <select
                  id="isPopular"
                  name="isPopular"
                  value={formData.isPopular}
                  onChange={handleChange}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="false">No — only in “See all categories”</option>
                  <option value="true">Yes — show in home popular strip</option>
                </select>
                <p className="text-xs text-muted-foreground">
                  Root categories marked popular appear first on the homepage; others appear after “See all”.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Image */}
        <Card>
          <CardHeader>
            <CardTitle>Category Image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!image ? (
              <ImageDropzone
                onImageAdd={handleImageAdd}
                multiple={false}
                maxImages={1}
                currentImageCount={0}
                uploadDirectory="categories"
              />
            ) : (
              <div className="space-y-4">
                <div className="relative border border-border rounded-lg p-4">
                  <img
                    src={image.url}
                    alt={image.altText || "Category image"}
                    className="w-full h-48 object-cover rounded mb-2"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext fill='%23999' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3EInvalid Image%3C/text%3E%3C/svg%3E";
                    }}
                  />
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
                  uploadDirectory="categories"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4 justify-end">
          <Link href="/admin/categories">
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
