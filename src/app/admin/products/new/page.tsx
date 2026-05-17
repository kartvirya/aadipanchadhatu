"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import { ArrowLeft, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { fetchAllPaginatedAdmin } from "@/lib/utils/fetch-all-paginated";

interface ImageData {
  url: string;
  altText: string;
}
interface AdminBrand {
  id: string;
  name: string;
}

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [useCustomBrand, setUseCustomBrand] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [images, setImages] = useState<ImageData[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [productId, setProductId] = useState<string | null>(null);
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
    fetchCategories();
    fetchBrands();
  }, []);

  useEffect(() => {
    if (!formData.brand?.trim() || brands.length === 0) return;
    const exists = brands.some(
      (b) => b.name.toLowerCase() === formData.brand.trim().toLowerCase()
    );
    if (!exists) setUseCustomBrand(true);
  }, [brands, formData.brand]);

  const fetchCategories = async () => {
    try {
      const rows = await fetchAllPaginatedAdmin<{ id: string; name: string }>(
        "/api/v1/admin/categories",
        { sortBy: "name", sortOrder: "asc" }
      );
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

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Auto-generate slug from title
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
    setImages([...images, { url, altText: altText || "" }]);
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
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
        stockQuantity: 0,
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

      const res = await fetch("/api/v1/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        const newProductId = data.data.id;
        const initialStock = parseInt(formData.stockQuantity, 10) || 0;
        setProductId(newProductId);

        // Add images if any were provided
        if (images.length > 0) {
          try {
            await Promise.all(
              images.map((img, index) =>
                fetch(`/api/v1/admin/products/${newProductId}/images`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    imageUrl: img.url,
                    altText: img.altText || undefined,
                    isPrimary: index === 0, // First image is primary
                  }),
                })
              )
            );
          } catch (imgError) {
            console.error("Failed to add images:", imgError);
            // Continue anyway - images can be added later
          }
        }

        // Record initial stock as inventory transaction so it appears in inventory list
        try {
          await fetch("/api/v1/admin/inventory/adjust", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              productId: newProductId,
              quantity: initialStock,
              transactionType: "purchase",
              notes:
                initialStock === 0
                  ? "Product registered in inventory (0 initial stock)"
                  : "Initial stock on product creation",
            }),
          });
        } catch (invError) {
          console.error("Failed to create initial inventory transaction:", invError);
        }

        // Don't redirect immediately if we want to allow adding variants
        // router.push(`/admin/products/${newProductId}`);
        // Instead, set the productId so variants can be added
        setProductId(newProductId);
        alert("Product created successfully! You can now add variants and images.");
      } else {
        if (data.errors) {
          const newErrors: Record<string, string> = {};
          data.errors.forEach((err: any) => {
            newErrors[err.path.join(".")] = err.message;
          });
          setErrors(newErrors);
        } else {
          alert(data.message || "Failed to create product");
        }
      }
    } catch (error) {
      console.error("Error creating product:", error);
      alert("Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-4">
          <Link href="/admin/products">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Create New Product</h1>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/products/import">Bulk import CSV</Link>
        </Button>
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

        {/* Product Images */}
        <Card>
          <CardHeader>
            <CardTitle>Product Images</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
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
              <p className="text-xs text-muted-foreground">
                {images.length} / 5 images
              </p>
            )}

            {images.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {images.length} image(s) will be added after product creation
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {images.map((img, index) => (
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
                        {index === 0 && (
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
                        onClick={() => handleRemoveImage(index)}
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

        {/* Product Variants - Only show after product is created */}
        {productId && (
          <ProductVariants
            productId={productId}
            variants={variants}
            onVariantsChange={setVariants}
          />
        )}

        {/* Actions */}
        <div className="flex gap-4 justify-end">
          <Link href="/admin/products">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={loading}>
            <Save className="w-4 h-4 mr-2" />
            {loading ? "Creating..." : "Create Product"}
          </Button>
        </div>
      </form>
    </div>
  );
}
