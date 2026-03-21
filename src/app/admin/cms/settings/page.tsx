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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Edit,
  Trash2,
  Settings,
  Globe,
  Mail,
  Phone,
  MapPin,
  FileText,
} from "lucide-react";

interface SiteSetting {
  id: string;
  key: string;
  value: string;
  type: string;
  category: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SettingForm {
  key: string;
  value: string;
  type: string;
  category: string;
  description: string;
  isActive: boolean;
}

const initialForm: SettingForm = {
  key: "",
  value: "",
  type: "text",
  category: "general",
  description: "",
  isActive: true,
};

const settingCategories = [
  { value: "general", label: "General", icon: Settings },
  { value: "contact", label: "Contact Info", icon: Phone },
  { value: "social", label: "Social Media", icon: Globe },
  { value: "seo", label: "SEO", icon: FileText },
  { value: "email", label: "Email", icon: Mail },
  { value: "appearance", label: "Appearance", icon: Settings },
];

const settingTypes = [
  { value: "text", label: "Text" },
  { value: "textarea", label: "Long Text" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "True/False" },
  { value: "url", label: "URL" },
  { value: "email", label: "Email" },
  { value: "color", label: "Color" },
  { value: "json", label: "JSON" },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSetting, setEditingSetting] = useState<SiteSetting | null>(null);
  const [form, setForm] = useState<SettingForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [activeCategory, setActiveCategory] = useState("general");

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/v1/cms/settings/admin');
      const data = await response.json();
      
      if (data.success) {
        setSettings(data.data.settings || []);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = editingSetting 
        ? `/api/v1/cms/settings/admin/${editingSetting.id}`
        : '/api/v1/cms/settings/admin';
      
      const method = editingSetting ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchSettings();
        setIsDialogOpen(false);
        setEditingSetting(null);
        setForm(initialForm);
      } else {
        alert(data.message || 'Failed to save setting');
      }
    } catch (error) {
      console.error('Error saving setting:', error);
      alert('Failed to save setting');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (setting: SiteSetting) => {
    setEditingSetting(setting);
    setForm({
      key: setting.key,
      value: setting.value,
      type: setting.type,
      category: setting.category,
      description: setting.description || "",
      isActive: setting.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this setting?')) return;

    try {
      const response = await fetch(`/api/v1/cms/settings/admin/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchSettings();
      } else {
        alert(data.message || 'Failed to delete setting');
      }
    } catch (error) {
      console.error('Error deleting setting:', error);
      alert('Failed to delete setting');
    }
  };

  const getSettingsByCategory = (category: string) => {
    return settings.filter(setting => setting.category === category);
  };

  const formatValue = (value: string, type: string) => {
    if (type === 'boolean') {
      return value === 'true' ? 'Yes' : 'No';
    }
    if (type === 'json') {
      try {
        return JSON.stringify(JSON.parse(value), null, 2).substring(0, 50) + '...';
      } catch {
        return value.substring(0, 50) + (value.length > 50 ? '...' : '');
      }
    }
    return value.length > 50 ? value.substring(0, 50) + '...' : value;
  };

  const renderFormField = () => {
    switch (form.type) {
      case 'textarea':
        return (
          <Textarea
            id="value"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
            rows={4}
          />
        );
      case 'boolean':
        return (
          <Select value={form.value} onValueChange={(value) => setForm({ ...form, value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">True</SelectItem>
              <SelectItem value="false">False</SelectItem>
            </SelectContent>
          </Select>
        );
      case 'color':
        return (
          <div className="flex gap-2">
            <Input
              id="value"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
            />
            <input
              type="color"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              className="w-12 h-10 border rounded"
            />
          </div>
        );
      default:
        return (
          <Input
            id="value"
            type={form.type === 'number' ? 'number' : form.type === 'email' ? 'email' : 'text'}
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
          />
        );
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Site Settings</h1>
          <p className="text-muted-foreground">
            Manage global site configuration and settings
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingSetting(null);
              setForm({ ...initialForm, category: activeCategory });
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Setting
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingSetting ? 'Edit Setting' : 'Add New Setting'}
              </DialogTitle>
              <DialogDescription>
                Configure global site settings and options
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="key">Key *</Label>
                    <Input
                      id="key"
                      value={form.key}
                      onChange={(e) => setForm({ ...form, key: e.target.value })}
                      placeholder="site_name, contact_email, etc."
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select value={form.type} onValueChange={(value) => setForm({ ...form, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {settingTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={form.category} onValueChange={(value) => setForm({ ...form, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {settingCategories.map(category => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="value">Value *</Label>
                  {renderFormField()}
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Brief description of what this setting controls"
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
              <DialogFooter>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Saving...' : editingSetting ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Site Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeCategory} onValueChange={setActiveCategory}>
            <TabsList className="grid grid-cols-3 lg:grid-cols-6 mb-6">
              {settingCategories.map((category) => {
                const Icon = category.icon;
                return (
                  <TabsTrigger key={category.value} value={category.value} className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{category.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {settingCategories.map((category) => (
              <TabsContent key={category.value} value={category.value}>
                {loading ? (
                  <div className="text-center py-8">Loading settings...</div>
                ) : getSettingsByCategory(category.value).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No settings found in {category.label.toLowerCase()} category
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Key</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {getSettingsByCategory(category.value).map((setting) => (
                        <TableRow key={setting.id}>
                          <TableCell>
                            <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                              {setting.key}
                            </code>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-xs text-sm">
                              {formatValue(setting.value, setting.type)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{setting.type}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-muted-foreground max-w-xs">
                              {setting.description}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={setting.isActive ? "default" : "secondary"}>
                              {setting.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(setting)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(setting.id)}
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
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}