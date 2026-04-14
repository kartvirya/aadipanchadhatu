"use client";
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
  Image as ImageIcon,
  Eye,
  EyeOff,
} from "lucide-react";

interface Banner {
  id: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  buttonText?: string | null;
  position: string;
  displayOrder: number;
  isActive: boolean;
  discountPrimary?: string | null;
  discountLine1?: string | null;
  discountLine2?: string | null;
  salePrice?: string | null;
  originalPrice?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface BannerForm {
  type: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  linkUrl: string;
  buttonText: string;
  position: string;
  displayOrder: number;
  isActive: boolean;
  discountPrimary: string;
  discountLine1: string;
  discountLine2: string;
  salePrice: string;
  originalPrice: string;
}

const initialForm: BannerForm = {
  type: "hero",
  title: "",
  subtitle: "",
  description: "",
  imageUrl: "",
  linkUrl: "",
  buttonText: "",
  position: "main",
  displayOrder: 1,
  isActive: true,
  discountPrimary: "",
  discountLine1: "",
  discountLine2: "",
  salePrice: "",
  originalPrice: "",
};

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [form, setForm] = useState<BannerForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const parseApiResponse = async (response: Response) => {
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const text = await response.text();
      throw new Error(text.startsWith("<!DOCTYPE") ? "Unexpected non-JSON API response" : text || "Invalid API response");
    }
    return response.json();
  };

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/v1/admin/cms/banners");
      const data = await parseApiResponse(response);
      
      if (response.ok && data.success) {
        setBanners(data.data.banners || []);
      } else {
        throw new Error(data.message || "Failed to fetch banners");
      }
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = editingBanner 
        ? `/api/v1/admin/cms/banners/${editingBanner.id}`
        : "/api/v1/admin/cms/banners";
      
      const method = editingBanner ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const data = await parseApiResponse(response);
      
      if (response.ok && data.success) {
        await fetchBanners();
        setIsDialogOpen(false);
        setEditingBanner(null);
        setForm(initialForm);
      } else {
        alert(data.message || 'Failed to save banner');
      }
    } catch (error) {
      console.error('Error saving banner:', error);
      alert('Failed to save banner');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setForm({
      title: banner.title,
      type: (banner as Banner & { type?: string }).type || "hero",
      subtitle: banner.subtitle || "",
      description: banner.description || "",
      imageUrl: banner.imageUrl,
      linkUrl: banner.linkUrl || "",
      buttonText: banner.buttonText || "",
      position: banner.position,
      displayOrder: banner.displayOrder,
      isActive: banner.isActive,
      discountPrimary: banner.discountPrimary || "",
      discountLine1: banner.discountLine1 || "",
      discountLine2: banner.discountLine2 || "",
      salePrice: banner.salePrice || "",
      originalPrice: banner.originalPrice || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this banner?')) return;

    try {
      const response = await fetch(`/api/v1/admin/cms/banners/${id}`, {
        method: 'DELETE',
      });

      const data = await parseApiResponse(response);
      
      if (response.ok && data.success) {
        await fetchBanners();
      } else {
        alert(data.message || 'Failed to delete banner');
      }
    } catch (error) {
      console.error('Error deleting banner:', error);
      alert('Failed to delete banner');
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/v1/admin/cms/banners/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      const data = await parseApiResponse(response);
      
      if (response.ok && data.success) {
        await fetchBanners();
      } else {
        alert(data.message || 'Failed to update banner');
      }
    } catch (error) {
      console.error('Error updating banner:', error);
      alert('Failed to update banner');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Banners</h1>
          <p className="text-muted-foreground">
            Manage hero banners and carousel content
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingBanner(null);
              setForm(initialForm);
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingBanner ? 'Edit Banner' : 'Add New Banner'}
              </DialogTitle>
              <DialogDescription>
                Create or modify banners for your website
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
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
                    <Label htmlFor="subtitle">Subtitle (optional tagline)</Label>
                    <Input
                      id="subtitle"
                      value={form.subtitle}
                      onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                      placeholder="Shown on side banners; legacy hero discount if badge fields empty"
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-border p-4 space-y-3 bg-muted/30">
                  <p className="text-sm font-medium text-foreground">Hero discount badge</p>
                  <p className="text-xs text-muted-foreground">
                    Controls the large blue offer text on the main carousel (e.g. &quot;30%&quot; + &quot;Off&quot; / &quot;Now&quot;). Leave all blank to hide the badge (unless subtitle uses the old % pattern).
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <Label htmlFor="discountPrimary">Highlight</Label>
                      <Input
                        id="discountPrimary"
                        value={form.discountPrimary}
                        onChange={(e) => setForm({ ...form, discountPrimary: e.target.value })}
                        placeholder="e.g. 30%"
                      />
                    </div>
                    <div>
                      <Label htmlFor="discountLine1">Line 1</Label>
                      <Input
                        id="discountLine1"
                        value={form.discountLine1}
                        onChange={(e) => setForm({ ...form, discountLine1: e.target.value })}
                        placeholder="e.g. Off"
                      />
                    </div>
                    <div>
                      <Label htmlFor="discountLine2">Line 2</Label>
                      <Input
                        id="discountLine2"
                        value={form.discountLine2}
                        onChange={(e) => setForm({ ...form, discountLine2: e.target.value })}
                        placeholder="e.g. Now"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="salePrice">Sale price (Rs)</Label>
                      <Input
                        id="salePrice"
                        value={form.salePrice}
                        onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
                        placeholder="e.g. 4999 — numbers only, no Rs"
                      />
                    </div>
                    <div>
                      <Label htmlFor="originalPrice">Original / list price (Rs)</Label>
                      <Input
                        id="originalPrice"
                        value={form.originalPrice}
                        onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                        placeholder="e.g. 6999 — shown struck-through if set"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="imageUrl">Image URL *</Label>
                  <Input
                    id="imageUrl"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    required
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
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select value={form.type} onValueChange={(value) => setForm({ ...form, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hero">Hero</SelectItem>
                        <SelectItem value="promo">Promo</SelectItem>
                        <SelectItem value="secondary">Secondary</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="position">Position</Label>
                    <Select value={form.position} onValueChange={(value) => setForm({ ...form, position: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">Left</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="right">Right</SelectItem>
                        <SelectItem value="main">Main</SelectItem>
                        <SelectItem value="side">Side</SelectItem>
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
                  {submitting ? 'Saving...' : editingBanner ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Banners</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading banners...</div>
          ) : banners.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No banners found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {banners.map((banner) => (
                  <TableRow key={banner.id}>
                    <TableCell>
                      {banner.imageUrl ? (
                        <img 
                          src={banner.imageUrl} 
                          alt={banner.title}
                          className="w-16 h-16 object-cover rounded"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                          <ImageIcon className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{banner.title}</div>
                        {banner.subtitle && (
                          <div className="text-sm text-muted-foreground">{banner.subtitle}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{banner.position}</Badge>
                    </TableCell>
                    <TableCell>{banner.displayOrder}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant={banner.isActive ? "default" : "secondary"}>
                          {banner.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleActive(banner.id, banner.isActive)}
                        >
                          {banner.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(banner)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(banner.id)}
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