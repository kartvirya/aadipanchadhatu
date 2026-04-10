"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Variant {
  id?: string;
  sku: string;
  name: string;
  attributes: Record<string, string>;
  price: number;
  discountedPrice?: number;
  stockQuantity: number;
  isDefault: boolean;
}

interface ProductVariantsProps {
  productId: string;
  variants: Variant[];
  onVariantsChange: (variants: Variant[]) => void;
}

export default function ProductVariants({
  productId,
  variants: initialVariants,
  onVariantsChange,
}: ProductVariantsProps) {
  const [variants, setVariants] = useState<Variant[]>(initialVariants || []);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Variant>>({
    sku: "",
    name: "",
    attributes: {},
    price: 0,
    discountedPrice: undefined,
    stockQuantity: 0,
    isDefault: false,
  });
  const [attributeKey, setAttributeKey] = useState("");
  const [attributeValue, setAttributeValue] = useState("");

  useEffect(() => {
    setVariants(initialVariants || []);
  }, [initialVariants]);

  const handleAddAttribute = () => {
    if (attributeKey && attributeValue) {
      setFormData({
        ...formData,
        attributes: {
          ...formData.attributes,
          [attributeKey]: attributeValue,
        },
      });
      setAttributeKey("");
      setAttributeValue("");
    }
  };

  const handleRemoveAttribute = (key: string) => {
    const newAttributes = { ...formData.attributes };
    delete newAttributes[key];
    setFormData({ ...formData, attributes: newAttributes });
  };

  const handleSaveVariant = async () => {
    if (!formData.sku || !formData.name || formData.price === undefined) {
      alert("Please fill in SKU, Name, and Price");
      return;
    }

    // Generate name from attributes if not provided
    if (!formData.name && Object.keys(formData.attributes || {}).length > 0) {
      formData.name = Object.values(formData.attributes || {}).join(" - ");
    }

    try {
      if (editingIndex !== null) {
        // Update existing variant
        const variant = variants[editingIndex];
        if (variant.id) {
          const res = await fetch(
            `/api/v1/admin/products/${productId}/variants/${variant.id}`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(formData),
            }
          );
          const data = await res.json();
          if (data.success) {
            const updated = [...variants];
            updated[editingIndex] = data.data;
            setVariants(updated);
            onVariantsChange(updated);
            setEditingIndex(null);
            resetForm();
          } else {
            alert(data.message || "Failed to update variant");
          }
        }
      } else {
        // Create new variant
        const res = await fetch(`/api/v1/admin/products/${productId}/variants`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (data.success) {
          const updated = [...variants, data.data];
          setVariants(updated);
          onVariantsChange(updated);
          resetForm();
          setShowAddForm(false);
        } else {
          alert(data.message || "Failed to create variant");
        }
      }
    } catch (error) {
      console.error("Error saving variant:", error);
      alert("Failed to save variant");
    }
  };

  const handleDeleteVariant = async (index: number) => {
    const variant = variants[index];
    if (!confirm(`Are you sure you want to delete variant "${variant.name}"?`)) {
      return;
    }

    if (variant.id) {
      try {
        const res = await fetch(
          `/api/v1/admin/products/${productId}/variants/${variant.id}`,
          {
            method: "DELETE",
          }
        );
        const data = await res.json();
        if (data.success) {
          const updated = variants.filter((_, i) => i !== index);
          setVariants(updated);
          onVariantsChange(updated);
        } else {
          alert(data.message || "Failed to delete variant");
        }
      } catch (error) {
        console.error("Error deleting variant:", error);
        alert("Failed to delete variant");
      }
    } else {
      // Remove unsaved variant
      const updated = variants.filter((_, i) => i !== index);
      setVariants(updated);
      onVariantsChange(updated);
    }
  };

  const handleEditVariant = (index: number) => {
    const variant = variants[index];
    setFormData(variant);
    setEditingIndex(index);
    setShowAddForm(true);
  };

  const resetForm = () => {
    setFormData({
      sku: "",
      name: "",
      attributes: {},
      price: 0,
      discountedPrice: undefined,
      stockQuantity: 0,
      isDefault: false,
    });
    setAttributeKey("");
    setAttributeValue("");
    setEditingIndex(null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Product Variants</CardTitle>
          {!showAddForm && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAddForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Variant
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="p-4 border border-border rounded-lg space-y-4 bg-muted/30">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">
                {editingIndex !== null ? "Edit Variant" : "Add New Variant"}
              </h3>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowAddForm(false);
                  resetForm();
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="variant-sku">
                  SKU <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="variant-sku"
                  value={formData.sku || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, sku: e.target.value })
                  }
                  placeholder="Variant SKU"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="variant-name">
                  Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="variant-name"
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g., Red - Small"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="variant-price">
                  Price (NPR) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="variant-price"
                  type="number"
                  value={formData.price || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      price: parseFloat(e.target.value) || 0,
                    })
                  }
                  step="0.01"
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="variant-discounted-price">
                  Discounted Price (NPR)
                </Label>
                <Input
                  id="variant-discounted-price"
                  type="number"
                  value={formData.discountedPrice || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      discountedPrice:
                        e.target.value === ""
                          ? undefined
                          : parseFloat(e.target.value) || undefined,
                    })
                  }
                  step="0.01"
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="variant-stock">Stock Quantity</Label>
                <Input
                  id="variant-stock"
                  type="number"
                  value={formData.stockQuantity || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      stockQuantity: parseInt(e.target.value) || 0,
                    })
                  }
                  min="0"
                />
              </div>

              <div className="space-y-2 flex items-end">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isDefault || false}
                    onChange={(e) =>
                      setFormData({ ...formData, isDefault: e.target.checked })
                    }
                    className="rounded border-border"
                  />
                  <span className="text-sm">Set as default variant</span>
                </label>
              </div>
            </div>

            {/* Attributes */}
            <div className="space-y-2">
              <Label>Attributes (e.g., Color, Size)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Attribute name (e.g., Color)"
                  value={attributeKey}
                  onChange={(e) => setAttributeKey(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddAttribute();
                    }
                  }}
                />
                <Input
                  placeholder="Attribute value (e.g., Red)"
                  value={attributeValue}
                  onChange={(e) => setAttributeValue(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddAttribute();
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddAttribute}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {formData.attributes &&
                Object.keys(formData.attributes).length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {Object.entries(formData.attributes).map(([key, value]) => (
                      <Badge
                        key={key}
                        variant="secondary"
                        className="flex items-center gap-1"
                      >
                        {key}: {value}
                        <button
                          type="button"
                          onClick={() => handleRemoveAttribute(key)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowAddForm(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="button" onClick={handleSaveVariant}>
                <Check className="w-4 h-4 mr-2" />
                {editingIndex !== null ? "Update" : "Add"} Variant
              </Button>
            </div>
          </div>
        )}

        {/* Variants List */}
        {variants.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No variants added yet. Click "Add Variant" to create one.
          </p>
        ) : (
          <div className="space-y-2">
            {variants.map((variant, index) => (
              <div
                key={variant.id || index}
                className={cn(
                  "p-4 border rounded-lg",
                  variant.isDefault
                    ? "border-primary bg-primary/10"
                    : "border-border"
                )}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium">{variant.name}</span>
                      {variant.isDefault && (
                        <Badge variant="default">Default</Badge>
                      )}
                      <span className="text-sm text-muted-foreground font-mono">
                        SKU: {variant.sku}
                      </span>
                    </div>
                    {variant.attributes &&
                      Object.keys(variant.attributes).length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-2">
                          {Object.entries(variant.attributes).map(
                            ([key, value]) => (
                              <Badge key={key} variant="outline">
                                {key}: {value}
                              </Badge>
                            )
                          )}
                        </div>
                      )}
                    <div className="flex gap-4 text-sm">
                      {variant.discountedPrice ? (
                        <>
                          <span className="line-through text-muted-foreground">
                            NPR {Number(variant.price).toLocaleString()}
                          </span>
                          <span className="font-medium text-emerald-700">
                            NPR {Number(variant.discountedPrice).toLocaleString()}
                          </span>
                        </>
                      ) : (
                        <span>
                          Price: NPR {Number(variant.price).toLocaleString()}
                        </span>
                      )}
                      <span>Stock: {variant.stockQuantity}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditVariant(index)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteVariant(index)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
