"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ImageDropzone from "@/components/admin/ImageDropzone";
import ProductVariants from "@/components/admin/ProductVariants";
import RichTextEditor from "@/components/admin/RichTextEditor";
import { Save, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchAllPaginatedAdmin } from "@/lib/utils/fetch-all-paginated";

interface ImageData {
  url: string;
  altText: string;
}

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export default function AddInventoryProductModal({
  open,
  onClose,
  onSuccess,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [images, setImages] = useState<ImageData[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [createdProductId, setCreatedProductId] = useState<string | null>(null);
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
    purchasedFrom: "",
    sellerLocation: "",
    sellerPhone: "",
    invoiceNumber: "",
    referenceType: "manual",
    referenceId: "",
    procurementNotes: "",
  });

  const reset = () => {
    setErrors({});
    setImages([]);
    setVariants([]);
    setCreatedProductId(null);
    setFormData({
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
      purchasedFrom: "",
      sellerLocation: "",
      sellerPhone: "",
      invoiceNumber: "",
      referenceType: "manual",
      referenceId: "",
      procurementNotes: "",
    });
  };

  useEffect(() => {
    if (!open) return;
    reset();
    (async () => {
      try {
        const rows = await fetchAllPaginatedAdmin("/api/v1/admin/categories", {
          sortBy: "name",
          sortOrder: "asc",
        });
        setCategories(rows);
      } catch {
        /* ignore */
      }
    })();
  }, [open]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "title" && !formData.slug) {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setFormData((prev) => ({ ...prev, slug }));
    }
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleImageAdd = (url: string, altText?: string) => {
    setImages((prev) => [...prev, { url, altText: altText || "" }]);
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const buildProcurementNotes = () =>
    [
      formData.purchasedFrom ? `Purchased From: ${formData.purchasedFrom}` : "",
      formData.sellerLocation ? `Seller Location: ${formData.sellerLocation}` : "",
      formData.sellerPhone ? `Seller Phone: ${formData.sellerPhone}` : "",
      formData.invoiceNumber ? `Invoice/Challan: ${formData.invoiceNumber}` : "",
      formData.procurementNotes ? `Notes: ${formData.procurementNotes}` : "",
    ]
      .filter(Boolean)
      .join(" | ") || undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createdProductId) return;

    setLoading(true);
    setErrors({});

    try {
      const slug =
        formData.slug.trim() ||
        formData.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

      const initialStock = parseInt(formData.stockQuantity, 10) || 0;
      if (initialStock < 0) {
        setErrors({ stockQuantity: "Stock must be 0 or more" });
        setLoading(false);
        return;
      }

      const payload: any = {
        sku: formData.sku.trim(),
        title: formData.title.trim(),
        slug,
        price: parseFloat(formData.price),
        stockQuantity: 0,
        lowStockThreshold: parseInt(formData.lowStockThreshold, 10) || 10,
        status: formData.status,
      };

      if (formData.description?.trim())
        payload.description = formData.description.trim();
      if (formData.shortDescription?.trim())
        payload.shortDescription = formData.shortDescription.trim();
      if (formData.discountedPrice && parseFloat(formData.discountedPrice) > 0) {
        payload.discountedPrice = parseFloat(formData.discountedPrice);
      }
      if (formData.categoryId) payload.categoryId = formData.categoryId;
      if (formData.brand?.trim()) payload.brand = formData.brand.trim();
      if (formData.weight && parseFloat(formData.weight) > 0) {
        payload.weight = parseFloat(formData.weight);
      }
      if (formData.length && formData.width && formData.height) {
        const length = parseFloat(formData.length);
        const width = parseFloat(formData.width);
        const height = parseFloat(formData.height);
        if (length > 0 && width > 0 && height > 0) {
          payload.dimensions = { length, width, height };
        }
      }
      if (formData.metaTitle?.trim())
        payload.metaTitle = formData.metaTitle.trim();
      if (formData.metaDescription?.trim())
        payload.metaDescription = formData.metaDescription.trim();

      const res = await fetch("/api/v1/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!data.success) {
        if (data.errors) {
          const newErrors: Record<string, string> = {};
          data.errors.forEach((err: any) => {
            newErrors[err.path.join(".")] = err.message;
          });
          setErrors(newErrors);
        }
        throw new Error(data.message || "Failed to create product");
      }

      const newProductId = data.data.id as string;
      setCreatedProductId(newProductId);

      if (images.length > 0) {
        await Promise.all(
          images.map((img, index) =>
            fetch(`/api/v1/admin/products/${newProductId}/images`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                imageUrl: img.url,
                altText: img.altText || undefined,
                isPrimary: index === 0,
              }),
            })
          )
        );
      }

      const uuidLike =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          formData.referenceId.trim()
        );
      const onboardingNote =
        initialStock === 0
          ? "Product registered in inventory (0 initial stock)"
          : undefined;
      const noteParts = [buildProcurementNotes(), onboardingNote].filter(Boolean);
      const notes = noteParts.length ? noteParts.join(" | ") : undefined;
      const adjRes = await fetch("/api/v1/admin/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: newProductId,
          quantity: initialStock,
          transactionType: "purchase",
          referenceType: formData.referenceType || undefined,
          referenceId: uuidLike ? formData.referenceId.trim() : undefined,
          notes,
        }),
      });
      const adjData = await adjRes.json();
      if (!adjRes.ok || !adjData.success) {
        throw new Error(
          adjData.message ||
            "Product created but failed to record inventory transaction"
        );
      }

      onSuccess();
    } catch (err: any) {
      setErrors((prev) => ({
        ...prev,
        _form: err?.message || "Something went wrong",
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    reset();
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-lg bg-background shadow-xl border">
        <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
          <div>
            <h2 className="text-lg font-semibold">
              {createdProductId
                ? "Product created — add variants"
                : "Add product to inventory"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Same details as the product page. Initial stock is recorded as a
              purchase transaction so it appears in inventory.
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {errors._form && (
            <p className="mb-3 text-sm text-destructive">{errors._form}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!createdProductId && (
              <>
                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-base">Basic Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="inv-sku">
                          SKU <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="inv-sku"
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
                        <Label htmlFor="inv-status">Status *</Label>
                        <select
                          id="inv-status"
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
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="inv-title">Title *</Label>
                        <Input
                          id="inv-title"
                          name="title"
                          value={formData.title}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="inv-slug">Slug</Label>
                        <Input
                          id="inv-slug"
                          name="slug"
                          value={formData.slug}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="inv-short">Short description</Label>
                        <Textarea
                          id="inv-short"
                          name="shortDescription"
                          value={formData.shortDescription}
                          onChange={handleChange}
                          rows={2}
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Description</Label>
                        <RichTextEditor
                          value={formData.description}
                          onChange={(value) =>
                            setFormData((prev) => ({ ...prev, description: value }))
                          }
                          placeholder="Product description..."
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-base">Pricing & stock</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="inv-price">Price (Rs) *</Label>
                        <Input
                          id="inv-price"
                          name="price"
                          type="number"
                          step="0.01"
                          min="0"
                          value={formData.price}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="inv-dprice">Discounted price</Label>
                        <Input
                          id="inv-dprice"
                          name="discountedPrice"
                          type="number"
                          step="0.01"
                          min="0"
                          value={formData.discountedPrice}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="inv-stock">
                          Initial stock (purchase qty) *
                        </Label>
                        <Input
                          id="inv-stock"
                          name="stockQuantity"
                          type="number"
                          min="0"
                          value={formData.stockQuantity}
                          onChange={handleChange}
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Product is created with 0 stock, then this quantity is
                          added via a purchase transaction.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="inv-low">Low stock threshold</Label>
                        <Input
                          id="inv-low"
                          name="lowStockThreshold"
                          type="number"
                          min="0"
                          value={formData.lowStockThreshold}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-base">
                      Procurement / receipt (optional)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <Input
                        name="purchasedFrom"
                        placeholder="Purchased from / vendor"
                        value={formData.purchasedFrom}
                        onChange={handleChange}
                      />
                      <Input
                        name="sellerLocation"
                        placeholder="Seller location"
                        value={formData.sellerLocation}
                        onChange={handleChange}
                      />
                      <Input
                        name="sellerPhone"
                        placeholder="Seller phone"
                        value={formData.sellerPhone}
                        onChange={handleChange}
                      />
                      <Input
                        name="invoiceNumber"
                        placeholder="Invoice / challan #"
                        value={formData.invoiceNumber}
                        onChange={handleChange}
                      />
                      <select
                        name="referenceType"
                        value={formData.referenceType}
                        onChange={handleChange}
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="manual">Reference: Manual</option>
                        <option value="purchase_order">Purchase order</option>
                        <option value="supplier_invoice">Supplier invoice</option>
                      </select>
                      <Input
                        name="referenceId"
                        placeholder="Reference UUID (optional)"
                        value={formData.referenceId}
                        onChange={handleChange}
                      />
                    </div>
                    <Textarea
                      name="procurementNotes"
                      placeholder="Additional procurement notes"
                      value={formData.procurementNotes}
                      onChange={handleChange}
                      rows={2}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-base">Category & brand</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="inv-cat">Category</Label>
                        <select
                          id="inv-cat"
                          name="categoryId"
                          value={formData.categoryId}
                          onChange={handleChange}
                          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">No category</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="inv-brand">Brand</Label>
                        <Input
                          id="inv-brand"
                          name="brand"
                          value={formData.brand}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-base">Shipping</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <Input
                        name="weight"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Weight (kg)"
                        value={formData.weight}
                        onChange={handleChange}
                      />
                      <Input
                        name="length"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Length (cm)"
                        value={formData.length}
                        onChange={handleChange}
                      />
                      <Input
                        name="width"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Width (cm)"
                        value={formData.width}
                        onChange={handleChange}
                      />
                      <Input
                        name="height"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Height (cm)"
                        value={formData.height}
                        onChange={handleChange}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-base">SEO</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      name="metaTitle"
                      placeholder="Meta title"
                      value={formData.metaTitle}
                      onChange={handleChange}
                    />
                    <Textarea
                      name="metaDescription"
                      placeholder="Meta description"
                      value={formData.metaDescription}
                      onChange={handleChange}
                      rows={2}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-base">Images</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {images.length < 5 ? (
                      <ImageDropzone
                        onImageAdd={handleImageAdd}
                        multiple
                        maxImages={5}
                        currentImageCount={images.length}
                        uploadDirectory="products"
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Max 5 images
                      </p>
                    )}
                    {images.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                        {images.map((img, index) => (
                          <div
                            key={index}
                            className="relative rounded border p-2"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={img.url}
                              alt=""
                              className="mb-2 h-20 w-full rounded object-cover"
                            />
                            {index === 0 && (
                              <Badge className="absolute right-2 top-2 text-[10px]">
                                Primary
                              </Badge>
                            )}
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="w-full"
                              onClick={() => handleRemoveImage(index)}
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="flex justify-end gap-2 pb-4">
                  <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    <Save className="mr-2 h-4 w-4" />
                    {loading ? "Saving…" : "Create & record stock"}
                  </Button>
                </div>
              </>
            )}

            {createdProductId && (
              <div className="space-y-4 pb-4">
                <p className="text-sm text-muted-foreground">
                  Product ID: <code className="text-xs">{createdProductId}</code>
                  . Add color/size variants below if needed.
                </p>
                <ProductVariants
                  productId={createdProductId}
                  variants={variants}
                  onVariantsChange={setVariants}
                />
                <div className="flex justify-end">
                  <Button type="button" onClick={handleDone}>
                    Done
                  </Button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
