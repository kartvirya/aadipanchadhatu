"use client";
export const dynamic = 'force-dynamic';
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Edit,
  Trash2,
  Tag,
  Eye,
  EyeOff,
  Percent,
  DollarSign,
} from "lucide-react";

interface Promotion {
  id: string;
  title: string;
  description?: string;
  discountType: string;
  discountValue?: number;
  imageUrl?: string;
  linkUrl?: string;
  buttonText?: string;
  backgroundColor?: string;
  textColor?: string;
  position: string;
  displayOrder: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface PromotionForm {
  title: string;
  description: string;
  discountType: string;
  discountValue: number | string;
  imageUrl: string;
  linkUrl: string;
  buttonText: string;
  backgroundColor: string;
  textColor: string;
  position: string;
  displayOrder: number;
  isActive: boolean;
  startDate: string;
  endDate: string;
}

const initialForm: PromotionForm = {
  title: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  imageUrl: "",
  linkUrl: "",
  buttonText: "",
  backgroundColor: "#F5F5F7",
  textColor: "#000000",
  position: "banner",
  displayOrder: 1,
  isActive: true,
  startDate: "",
  endDate: "",
};

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [form, setForm] = useState<PromotionForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchPromotions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/v1/cms/promotions/admin');
      const data = await response.json();
      
      if (data.success) {
        setPromotions(data.data.promotions || []);
      }
    } catch (error) {
      console.error('Error fetching promotions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = editingPromotion 
        ? `/api/v1/cms/promotions/admin/${editingPromotion.id}`
        : '/api/v1/cms/promotions/admin';
      
      const method = editingPromotion ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...form,
          discountValue: form.discountValue ? Number(form.discountValue) : null,
          startDate: form.startDate || null,
          endDate: form.endDate || null,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchPromotions();
        setIsDialogOpen(false);
        setEditingPromotion(null);
        setForm(initialForm);
      } else {
        alert(data.message || 'Failed to save promotion');
      }
    } catch (error) {
      console.error('Error saving promotion:', error);
      alert('Failed to save promotion');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (promotion: Promotion) => {
    setEditingPromotion(promotion);
    setForm({
      title: promotion.title,
      description: promotion.description || "",
      discountType: promotion.discountType,
      discountValue: promotion.discountValue || "",
      imageUrl: promotion.imageUrl || "",
      linkUrl: promotion.linkUrl || "",
      buttonText: promotion.buttonText || "",
      backgroundColor: promotion.backgroundColor || "#F5F5F7",
      textColor: promotion.textColor || "#000000",
      position: promotion.position,
      displayOrder: promotion.displayOrder,
      isActive: promotion.isActive,
      startDate: promotion.startDate ? promotion.startDate.split('T')[0] : "",
      endDate: promotion.endDate ? promotion.endDate.split('T')[0] : "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this promotion?')) return;

    try {
      const response = await fetch(`/api/v1/cms/promotions/admin/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchPromotions();
      } else {
        alert(data.message || 'Failed to delete promotion');
      }
    } catch (error) {
      console.error('Error deleting promotion:', error);
      alert('Failed to delete promotion');
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/v1/cms/promotions/admin/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchPromotions();
      } else {
        alert(data.message || 'Failed to update promotion');
      }
    } catch (error) {
      console.error('Error updating promotion:', error);
      alert('Failed to update promotion');
    }
  };

  const formatDiscount = (promotion: Promotion) => {
    if (!promotion.discountValue) return 'Special Offer';
    
    if (promotion.discountType === 'percentage') {
      return `${promotion.discountValue}% OFF`;
    } else if (promotion.discountType === 'fixed') {
      return `Rs. ${promotion.discountValue} OFF`;
    }
    return 'Special Offer';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Promotions</h1>
          <p className="text-muted-foreground">
            Manage promotional banners and special offers
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingPromotion(null);
              setForm(initialForm);
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Promotion
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPromotion ? 'Edit Promotion' : 'Add New Promotion'}
              </DialogTitle>
              <DialogDescription>
                Create or modify promotional offers and banners
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="discountType">Discount Type</Label>
                    <Select value={form.discountType} onValueChange={(value) => setForm({ ...form, discountType: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="fixed">Fixed Amount</SelectItem>
                        <SelectItem value="special">Special Offer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="discountValue">Discount Value</Label>
                    <Input
                      id="discountValue"
                      type="number"
                      value={form.discountValue}
                      onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                      placeholder={form.discountType === 'percentage' ? '20' : '500'}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="imageUrl">Image URL</Label>
                  <Input
                    id="imageUrl"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="linkUrl">Link URL</Label>
                    <Input
                      id="linkUrl"
                      value={form.linkUrl}
                      onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="buttonText">Button Text</Label>
                    <Input
                      id="buttonText"
                      value={form.buttonText}
                      onChange={(e) => setForm({ ...form, buttonText: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="backgroundColor">Background Color</Label>
                    <div className="flex gap-2">
                      <Input
                        id="backgroundColor"
                        value={form.backgroundColor}
                        onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                      />
                      <input
                        type="color"
                        value={form.backgroundColor}
                        onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                        className="w-12 h-10 border rounded"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="textColor">Text Color</Label>
                    <div className="flex gap-2">
                      <Input
                        id="textColor"
                        value={form.textColor}
                        onChange={(e) => setForm({ ...form, textColor: e.target.value })}
                      />
                      <input
                        type="color"
                        value={form.textColor}
                        onChange={(e) => setForm({ ...form, textColor: e.target.value })}
                        className="w-12 h-10 border rounded"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={form.endDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="position">Position</Label>
                    <Select value={form.position} onValueChange={(value) => setForm({ ...form, position: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="banner">Banner</SelectItem>
                        <SelectItem value="header">Header</SelectItem>
                        <SelectItem value="sidebar">Sidebar</SelectItem>
                        <SelectItem value="footer">Footer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="displayOrder">Display Order</Label>
                    <Input
                      id="displayOrder"
                      type="number"
                      min="1"
                      value={form.displayOrder}
                      onChange={(e) => setForm({ ...form, displayOrder: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="isActive">Status</Label>
                    <div className="flex items-center space-x-2 mt-2">
                      <Switch
                        id="isActive"
                        checked={form.isActive}
                        onCheckedChange={(checked) => setForm({ ...form, isActive: checked })}
                      />
                      <Label htmlFor="isActive">Active</Label>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Saving...' : editingPromotion ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Promotions</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading promotions...</div>
          ) : promotions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No promotions found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Valid Period</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {promotions.map((promotion) => (
                  <TableRow key={promotion.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{promotion.title}</div>
                        {promotion.description && (
                          <div className="text-sm text-muted-foreground">
                            {promotion.description.substring(0, 60)}
                            {promotion.description.length > 60 && '...'}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {promotion.discountType === 'percentage' ? (
                          <Percent className="h-4 w-4 text-green-600" />
                        ) : (
                          <DollarSign className="h-4 w-4 text-blue-600" />
                        )}
                        <span className="font-medium">{formatDiscount(promotion)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{promotion.position}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {promotion.startDate && promotion.endDate ? (
                          <>
                            {new Date(promotion.startDate).toLocaleDateString()} - {new Date(promotion.endDate).toLocaleDateString()}
                          </>
                        ) : (
                          <span className="text-muted-foreground">No expiry</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{promotion.displayOrder}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant={promotion.isActive ? "default" : "secondary"}>
                          {promotion.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleActive(promotion.id, promotion.isActive)}
                        >
                          {promotion.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(promotion)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(promotion.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}