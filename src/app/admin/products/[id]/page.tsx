"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ImageDropzone from "@/components/admin/ImageDropzone";
import ProductImageWatermark from "@/components/Common/ProductImageWatermark";
import ProductVariants from "@/components/admin/ProductVariants";
import RichTextEditor from "@/components/admin/RichTextEditor";
import { ArrowLeft, Save, Star, Trash2, Copy, Eye, ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { fetchAllPaginatedAdmin } from "@/lib/utils/fetch-all-paginated";

interface ProductImage {
  id: string;
  imageUrl: string;
  altText?: string;
  isPrimary: boolean;
  displayOrder: number;
}

interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  attributes: Record<string, string>;
  price: number;
  discountedPrice?: number;
  stockQuantity: number;
  isDefault: boolean;
}
interface AdminBrand {
  id: string;
  name: string;
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [useCustomBrand, setUseCustomBrand] = useState(false);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [addingImage, setAddingImage] = useState(false);
  const [formData, setFormData] = useState({
    sku: "",
    title: "",
    slug: "",
    description: "",
    shortDescription: "",
    price: "",
    discountedPrice: "",
    stockQuantity: "0",
    lowStockThreshold: "10",
    status: "draft",
    categoryId: "",
    brand: "",
    weight: "",
    length: "",
    width: "",
    height: "",
    metaTitle: "",
    metaDescription: "",
    freeShipping: false,
    featuredProduct: false,
  });

  useEffect(() => {
    if (productId) {
      fetchCategories();
      fetchBrands();
      fetchProduct();
    }
  }, [productId]);

  useEffect(() => {
    if (!formData.brand?.trim() || brands.length === 0) return;
    const exists = brands.some(
      (b) => b.name.toLowerCase() === formData.brand.trim().toLowerCase()
    );
    setUseCustomBrand(!exists);
  }, [brands, formData.brand]);

  const fetchCategories = async () => {
    try {
      const rows = await fetchAllPaginatedAdmin<{ id: string; name: string }>(
        "/api/v1/admin/categories",
        {
        sortBy: "name",
        sortOrder: "asc",
      });
      setCategories(rows);
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  };

  const fetchBrands = async () => {
    try {
      const rows = await fetchAllPaginatedAdmin<AdminBrand>("/api/v1/admin/brands", {
        status: "active",
        sortBy: "name",
        sortOrder: "asc",
      });
      setBrands(rows);
    } catch (error) {
      console.error("Failed to fetch brands", error);
    }
  };

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/products/${productId}`);
      const data = await res.json();
      if (data.success) {
        const product = data.data;
        setFormData({
          sku: product.sku || "",
          title: product.title || "",
          slug: product.slug || "",
          description: product.description || "",
          shortDescription: product.shortDescription || "",
          price: product.price?.toString() || "",
          discountedPrice: product.discountedPrice?.toString() || "",
          stockQuantity: product.stockQuantity?.toString() || "0",
          lowStockThreshold: product.lowStockThreshold?.toString() || "10",
          status: product.status || "draft",
          categoryId: product.category?.id || product.categoryId || "",
          brand: product.brand || "",
          weight: product.weight?.toString() || "",
          length: product.dimensions?.length?.toString() || "",
          width: product.dimensions?.width?.toString() || "",
          height: product.dimensions?.height?.toString() || "",
          metaTitle: product.metaTitle || "",
          metaDescription: product.metaDescription || "",
          freeShipping: Boolean(product.freeShipping),
          featuredProduct: Boolean(product.featuredProduct),
        });
        const productImages = product.images || [];
        setImages(productImages);
        const productVariants = product.variants || [];
        setVariants(productVariants);
      } else {
        alert("Product not found");
        router.push("/admin/products");
      }
    } catch (error) {
      console.error("Failed to fetch product:", error);
      alert("Failed to fetch product");
      router.push("/admin/products");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    try {
      const payload: any = {
        sku: formData.sku.trim(),
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        price: parseFloat(formData.price),
        stockQuantity: parseInt(formData.stockQuantity) || 0,
        lowStockThreshold: parseInt(formData.lowStockThreshold) || 10,
        status: formData.status,
      };

      // Only include optional fields if they have values
      if (formData.description?.trim()) {
        payload.description = formData.description.trim();
      }
      if (formData.shortDescription?.trim()) {
        payload.shortDescription = formData.shortDescription.trim();
      }
      if (formData.discountedPrice && parseFloat(formData.discountedPrice) > 0) {
        payload.discountedPrice = parseFloat(formData.discountedPrice);
      }
      if (formData.categoryId) {
        payload.categoryId = formData.categoryId;
      } else {
        payload.categoryId = null;
      }
      if (formData.brand?.trim()) {
        payload.brand = formData.brand.trim();
      }
      if (formData.weight && parseFloat(formData.weight) > 0) {
        payload.weight = parseFloat(formData.weight);
      }
      if (formData.length && formData.width && formData.height) {
        const length = parseFloat(formData.length);
        const width = parseFloat(formData.width);
        const height = parseFloat(formData.height);
        if (length > 0 && width > 0 && height > 0) {
          payload.dimensions = {
            length,
            width,
            height,
          };
        }
      }
      if (formData.metaTitle?.trim()) {
        payload.metaTitle = formData.metaTitle.trim();
      }
      if (formData.metaDescription?.trim()) {
        payload.metaDescription = formData.metaDescription.trim();
      }
      payload.freeShipping = formData.freeShipping;
      payload.featuredProduct = formData.featuredProduct;

      const res = await fetch(`/api/v1/admin/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        alert("Product updated successfully!");
        fetchProduct();
      } else {
        if (data.errors) {
          const newErrors: Record<string, string> = {};
          data.errors.forEach((err: any) => {
            newErrors[err.path.join(".")] = err.message;
          });
          setErrors(newErrors);
        } else {
          alert(data.message || "Failed to update product");
        }
      }
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Failed to update product");
    } finally {
      setSaving(false);
    }
  };

  const handleImageAdd = async (url: string, altText?: string) => {
    // Check if we already have 5 images
    if (images.length >= 5) {
      alert("Maximum 5 images allowed per product");
      return;
    }

    setAddingImage(true);
    try {
      // Check if this is the first image (should be primary)
      const isFirstImage = images.length === 0;

      const res = await fetch(`/api/v1/admin/products/${productId}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: url,
          altText: altText || undefined,
          isPrimary: isFirstImage,
        }),
      });

      const data = await res.json();
      if (data.success) {
        fetchProduct();
      } else {
        alert(data.message || "Failed to add image");
      }
    } catch (error) {
      console.error("Failed to add image:", error);
      alert("Failed to add image");
    } finally {
      setAddingImage(false);
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;

    try {
      const res = await fetch(`/api/v1/admin/products/${productId}/images/${imageId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (data.success) {
        fetchProduct();
      } else {
        alert(data.message || "Failed to delete image");
      }
    } catch (error) {
      console.error("Failed to delete image:", error);
      alert("Failed to delete image");
    }
  };

  const handleSetPrimary = async (imageId: string) => {
    try {
      // First, unset all primary images
      await Promise.all(
        images
          .filter((img) => img.isPrimary)
          .map((img) =>
            fetch(`/api/v1/admin/products/${productId}/images/${img.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ isPrimary: false }),
            })
          )
      );

      // Then set the new primary
      const res = await fetch(`/api/v1/admin/products/${productId}/images/${imageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPrimary: true }),
      });

      const data = await res.json();
      if (data.success) {
        fetchProduct();
      } else {
        alert(data.message || "Failed to set primary image");
      }
    } catch (error) {
      console.error("Failed to set primary image:", error);
      alert("Failed to set primary image");
    }
  };

  const handleMoveImage = async (imageId: string, direction: "up" | "down") => {
    const currentIndex = images.findIndex((img) => img.id === imageId);
    if (currentIndex === -1) return;

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= images.length) return;

    try {
      // Swap display orders
      const currentImage = images[currentIndex];
      const targetImage = images[newIndex];

      // Update both images' display orders
      await Promise.all([
        fetch(`/api/v1/admin/products/${productId}/images/${currentImage.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayOrder: targetImage.displayOrder }),
        }),
        fetch(`/api/v1/admin/products/${productId}/images/${targetImage.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayOrder: currentImage.displayOrder }),
        }),
      ]);

      fetchProduct();
    } catch (error) {
      console.error("Failed to reorder image:", error);
      alert("Failed to reorder image");
    }
  };

  const handleDuplicate = async () => {
    if (!confirm("Are you sure you want to duplicate this product?")) return;
    
    try {
      const res = await fetch(`/api/v1/admin/products/${productId}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        alert("Product duplicated successfully! Redirecting to the new product...");
        router.push(`/admin/products/${data.data.id}`);
      } else {
        alert(data.message || "Failed to duplicate product");
      }
    } catch (error) {
      console.error("Failed to duplicate product:", error);
      alert("Failed to duplicate product");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-muted-foreground">Loading product...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/admin/products">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Edit Product</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDuplicate}
            title="Duplicate Product"
          >
            <Copy className="w-4 h-4 mr-2" />
            Duplicate
          </Button>
          {formData.status === "published" && (
            <Link
              href={`/products/${formData.slug || productId}`}
              target="_blank"
            >
              <Button variant="outline" size="sm" title="Preview Product">
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sku">
                      SKU <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="sku"
                      name="sku"
                      value={formData.sku}
                      onChange={handleChange}
                      required
                      className={cn(errors.sku && "border-destructive")}
                    />
                    {errors.sku && (
                      <p className="text-sm text-destructive">{errors.sku}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">
                      Status <span className="text-destructive">*</span>
                    </Label>
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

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
                    <Label htmlFor="shortDescription">Short Description</Label>
                    <Textarea
                      id="shortDescription"
                      name="shortDescription"
                      value={formData.shortDescription}
                      onChange={handleChange}
                      rows={2}
                    />
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <RichTextEditor
                      value={formData.description}
                      onChange={(value) =>
                        setFormData((prev) => ({ ...prev, description: value }))
                      }
                      placeholder="Enter product description..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pricing & Inventory */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing & Inventory</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">
                      Price (Rs) <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      step="0.01"
                      min="0"
                      className={cn(errors.price && "border-destructive")}
                    />
                    {errors.price && (
                      <p className="text-sm text-destructive">{errors.price}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="discountedPrice">Discounted Price (Rs)</Label>
                    <Input
                      id="discountedPrice"
                      name="discountedPrice"
                      type="number"
                      value={formData.discountedPrice}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stockQuantity">
                      Stock Quantity <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="stockQuantity"
                      name="stockQuantity"
                      type="number"
                      value={formData.stockQuantity}
                      onChange={handleChange}
                      required
                      min="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                    <Input
                      id="lowStockThreshold"
                      name="lowStockThreshold"
                      type="number"
                      value={formData.lowStockThreshold}
                      onChange={handleChange}
                      min="0"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Category & Brand */}
            <Card>
              <CardHeader>
                <CardTitle>Category & Brand</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="categoryId">Category</Label>
                    <select
                      id="categoryId"
                      name="categoryId"
                      value={formData.categoryId}
                      onChange={handleChange}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">No Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="brand">Brand</Label>
                    {!useCustomBrand ? (
                      <select
                        id="brand"
                        name="brand"
                        value={formData.brand}
                        onChange={handleChange}
                        className={cn(
                          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
                          errors.brand && "border-destructive"
                        )}
                      >
                        <option value="">Select brand</option>
                        {brands.map((brand) => (
                          <option key={brand.id} value={brand.name}>
                            {brand.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        id="brand"
                        name="brand"
                        value={formData.brand}
                        onChange={handleChange}
                        placeholder="Custom/local brand name"
                      />
                    )}
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Checkbox
                        checked={useCustomBrand}
                        onCheckedChange={(v) => setUseCustomBrand(Boolean(v))}
                      />
                      Use custom/local brand
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shipping */}
            <Card>
              <CardHeader>
                <CardTitle>Shipping Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3 rounded-md border border-input p-4">
                  <Checkbox
                    id="freeShipping"
                    checked={formData.freeShipping}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({
                        ...prev,
                        freeShipping: checked === true,
                      }))
                    }
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="freeShipping" className="cursor-pointer font-medium">
                      Free shipping
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      No delivery fee when the cart contains only products with free shipping.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input
                      id="weight"
                      name="weight"
                      type="number"
                      value={formData.weight}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="length">Length (cm)</Label>
                    <Input
                      id="length"
                      name="length"
                      type="number"
                      value={formData.length}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="width">Width (cm)</Label>
                    <Input
                      id="width"
                      name="width"
                      type="number"
                      value={formData.width}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="height">Height (cm)</Label>
                    <Input
                      id="height"
                      name="height"
                      type="number"
                      value={formData.height}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Homepage Visibility */}
            <Card>
              <CardHeader>
                <CardTitle>Homepage Visibility</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3 rounded-md border border-input p-4">
                  <Checkbox
                    id="featuredProduct"
                    checked={formData.featuredProduct}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({
                        ...prev,
                        featuredProduct: checked === true,
                      }))
                    }
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="featuredProduct" className="cursor-pointer font-medium">
                      Featured product
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Show this product in the homepage Featured Products section.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* SEO */}
            <Card>
              <CardHeader>
                <CardTitle>SEO Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="metaTitle">Meta Title</Label>
                    <Input
                      id="metaTitle"
                      name="metaTitle"
                      value={formData.metaTitle}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="metaDescription">Meta Description</Label>
                    <Textarea
                      id="metaDescription"
                      name="metaDescription"
                      value={formData.metaDescription}
                      onChange={handleChange}
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Product Variants */}
            <ProductVariants
              productId={productId}
              variants={variants}
              onVariantsChange={(v) => setVariants(v as ProductVariant[])}
            />

            {/* Actions */}
            <div className="flex gap-4 justify-end">
              <Link href="/admin/products">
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

        {/* Image Management Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Product Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add New Image */}
              <div>
                {images.length < 5 ? (
                  <ImageDropzone
                    onImageAdd={handleImageAdd}
                    multiple={true}
                    maxImages={5}
                    currentImageCount={images.length}
                    uploadDirectory="products"
                  />
                ) : (
                  <div className="p-4 border border-border rounded-lg bg-muted/30 text-center">
                    <p className="text-sm text-muted-foreground">
                      Maximum 5 images reached
                    </p>
                  </div>
                )}
                {images.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {images.length} / 5 images
                  </p>
                )}
              </div>

              {/* Existing Images */}
              <div className="space-y-3">
                {!images || images.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No images added yet
                  </p>
                ) : (
                  <>
                    {images
                      .filter((image) => image && image.id && image.imageUrl)
                      .sort((a, b) => a.displayOrder - b.displayOrder)
                      .map((image, index) => {
                        // Normalize image URL
                        let imageSrc = image.imageUrl;
                        if (!imageSrc) {
                          return null;
                        }
                        
                        // Handle relative URLs
                        if (!imageSrc.startsWith('http') && !imageSrc.startsWith('//')) {
                          if (!imageSrc.startsWith('/')) {
                            imageSrc = `/${imageSrc}`;
                          }
                        }

                        return (
                          <div
                            key={image.id}
                            className={cn(
                              "p-3 border rounded-lg",
                              image.isPrimary
                                ? "border-primary bg-primary/10"
                                : "border-border"
                            )}
                          >
                            <div className="relative w-full h-32 bg-muted rounded mb-2 overflow-hidden flex items-center justify-center">
                              <img
                                src={imageSrc}
                                alt={image.altText || "Product image"}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext fill='%23999' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3EInvalid Image%3C/text%3E%3C/svg%3E";
                                }}
                              />
                              <ProductImageWatermark size="md" />
                            </div>
                            <div className="flex items-center justify-between mb-2">
                              {image.isPrimary && (
                                <Badge variant="default">
                                  <Star className="w-3 h-3 mr-1" />
                                  Primary
                                </Badge>
                              )}
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleMoveImage(image.id, "up")}
                                  disabled={index === 0}
                                  title="Move up"
                                >
                                  <ChevronUp className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleMoveImage(image.id, "down")}
                                  disabled={index === images.length - 1}
                                  title="Move down"
                                >
                                  <ChevronDown className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            <div className="flex gap-2 mt-2">
                              {!image.isPrimary && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1"
                                  onClick={() => handleSetPrimary(image.id)}
                                >
                                  <Star className="w-3 h-3 mr-1" />
                                  Set Primary
                                </Button>
                              )}
                              <Button
                                variant="destructive"
                                size="sm"
                                className="flex-1"
                                onClick={() => handleDeleteImage(image.id)}
                              >
                                <Trash2 className="w-3 h-3 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
