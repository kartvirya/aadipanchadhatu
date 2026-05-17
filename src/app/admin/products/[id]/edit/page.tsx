"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ImageDropzone from "@/components/admin/ImageDropzone";
import ProductImageWatermark from "@/components/Common/ProductImageWatermark";
import ProductVariants from "@/components/admin/ProductVariants";
import RichTextEditor from "@/components/admin/RichTextEditor";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { fetchAllPaginatedAdmin } from "@/lib/utils/fetch-all-paginated";

interface ImageData {
  id?: string;
  url: string;
  altText: string;
  isPrimary?: boolean;
  displayOrder?: number;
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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [images, setImages] = useState<ImageData[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [newImages, setNewImages] = useState<ImageData[]>([]);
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
      const rows = await fetchAllPaginatedAdmin("/api/v1/admin/categories", {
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
          categoryId: product.categoryId || "",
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

        // Set images
        if (product.images && product.images.length > 0) {
          const productImages = product.images.map((img: any) => ({
            id: img.id,
            url: img.imageUrl,
            altText: img.altText || "",
            isPrimary: img.isPrimary || false,
            displayOrder: img.displayOrder || 0,
          }));
          setImages(productImages);
        }

        // Set variants
        if (product.variants && product.variants.length > 0) {
          setVariants(product.variants);
        }
      } else {
        alert("Failed to fetch product details");
        router.push("/admin/products");
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      alert("Failed to fetch product details");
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
    
    // Auto-generate slug from title if slug is empty
    if (name === "title" && !formData.slug) {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setFormData((prev) => ({ ...prev, slug }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleImageAdd = (url: string, altText?: string) => {
    setNewImages([...newImages, { url, altText: altText || "" }]);
  };

  const handleRemoveNewImage = (index: number) => {
    setNewImages(newImages.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = async (imageId: string) => {
    try {
      const res = await fetch(`/api/v1/admin/products/${productId}/images/${imageId}`, {
        method: "DELETE",
      });
      
      if (res.ok) {
        setImages(images.filter(img => img.id !== imageId));
      } else {
        alert("Failed to delete image");
      }
    } catch (error) {
      console.error("Error deleting image:", error);
      alert("Failed to delete image");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    try {
      // Generate slug from title if not provided
      const slug =
        formData.slug.trim() ||
        formData.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

      const payload: any = {
        sku: formData.sku.trim(),
        title: formData.title.trim(),
        slug: slug,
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

      // Update the product
      const res = await fetch(`/api/v1/admin/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        // Add new images if any were provided
        if (newImages.length > 0) {
          try {
            await Promise.all(
              newImages.map((img, index) =>
                fetch(`/api/v1/admin/products/${productId}/images`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    imageUrl: img.url,
                    altText: img.altText || undefined,
                    isPrimary: images.length === 0 && index === 0, // First image is primary if no existing images
                  }),
                })
              )
            );
            setNewImages([]); // Clear new images after successful addition
          } catch (imgError) {
            console.error("Failed to add new images:", imgError);
          }
        }

        alert("Product updated successfully!");
        router.push(`/admin/products/${productId}`);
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading product...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href={`/admin/products/${productId}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Edit Product</h1>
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
                <p className="text-xs text-muted-foreground">
                  Auto-generated from title if left empty
                </p>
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

        {/* Existing Product Images */}
        {images.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Existing Product Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="relative border border-border rounded-lg p-2"
                  >
                    <div className="relative mb-2 overflow-hidden rounded">
                      <img
                        src={img.url}
                        alt={img.altText || "Product image"}
                        className="w-full h-24 object-cover rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext fill='%23999' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3EInvalid Image%3C/text%3E%3C/svg%3E";
                        }}
                      />
                      <ProductImageWatermark />
                      {img.isPrimary && (
                        <Badge
                          variant="default"
                          className="absolute top-2 left-2 text-xs z-[2]"
                        >
                          Primary
                        </Badge>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() => img.id && handleRemoveExistingImage(img.id)}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Add New Product Images */}
        <Card>
          <CardHeader>
            <CardTitle>Add New Product Images</CardTitle>
            <CardDescription>
              Bulk upload images or ZIP archives in the{" "}
              <Link href="/admin/media" className="text-primary underline font-medium">
                Media library
              </Link>
              , then paste URLs here or use the dropzone below.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(images.length + newImages.length) < 5 ? (
              <ImageDropzone
                onImageAdd={handleImageAdd}
                multiple={true}
                maxImages={5}
                currentImageCount={images.length + newImages.length}
                uploadDirectory="products"
              />
            ) : (
              <div className="p-4 border border-border rounded-lg bg-muted/30 text-center">
                <p className="text-sm text-muted-foreground">
                  Maximum 5 images reached
                </p>
              </div>
            )}
            {(images.length + newImages.length) > 0 && (
              <p className="text-xs text-muted-foreground">
                {images.length + newImages.length} / 5 images
              </p>
            )}

            {newImages.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {newImages.length} new image(s) will be added
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {newImages.map((img, index) => (
                    <div
                      key={index}
                      className="relative border border-border rounded-lg p-2"
                    >
                      <div className="relative mb-2 overflow-hidden rounded">
                        <img
                          src={img.url}
                          alt={img.altText || "Product image"}
                          className="w-full h-24 object-cover rounded"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext fill='%23999' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3EInvalid Image%3C/text%3E%3C/svg%3E";
                          }}
                        />
                        <ProductImageWatermark />
                        <Badge
                          variant="secondary"
                          className="absolute top-2 left-2 text-xs z-[2]"
                        >
                          New
                        </Badge>
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="w-full mt-2"
                        onClick={() => handleRemoveNewImage(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
          <Link href={`/admin/products/${productId}`}>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Update Product"}
          </Button>
        </div>
      </form>
    </div>
  );
}