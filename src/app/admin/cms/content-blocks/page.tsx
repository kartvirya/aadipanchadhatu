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
  FileText,
  Eye,
  EyeOff,
  Code,
} from "lucide-react";

interface ContentBlock {
  id: string;
  identifier: string;
  title: string;
  content?: any;
  imageUrl?: string;
  contentType?: string;
  position?: string;
  displayOrder?: number;
  isActive: boolean;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

interface ContentBlockForm {
  identifier: string;
  title: string;
  content: string;
  contentType: string;
  position: string;
  displayOrder: number;
  isActive: boolean;
}

const initialForm: ContentBlockForm = {
  identifier: "",
  title: "",
  content: "",
  contentType: "text",
  position: "main",
  displayOrder: 1,
  isActive: true,
};

export default function ContentBlocksPage() {
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ContentBlock | null>(null);
  const [form, setForm] = useState<ContentBlockForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchContentBlocks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/v1/admin/cms/content-blocks');
      const data = await response.json();
      
      if (data.success) {
        setContentBlocks(data.data.contentBlocks || []);
      }
    } catch (error) {
      console.error('Error fetching content blocks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContentBlocks();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = editingBlock 
        ? `/api/v1/admin/cms/content-blocks/${editingBlock.id}`
        : '/api/v1/admin/cms/content-blocks';
      
      const method = editingBlock ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchContentBlocks();
        setIsDialogOpen(false);
        setEditingBlock(null);
        setForm(initialForm);
      } else {
        alert(data.message || 'Failed to save content block');
      }
    } catch (error) {
      console.error('Error saving content block:', error);
      alert('Failed to save content block');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (block: ContentBlock) => {
    setEditingBlock(block);
    const meta = block.metadata || {};
    setForm({
      identifier: block.identifier,
      title: block.title,
      content: typeof block.content === 'object' ? JSON.stringify(block.content, null, 2) : (block.content || ''),
      contentType: block.contentType || meta.contentType || 'text',
      position: block.position || meta.position || 'main',
      displayOrder: block.displayOrder ?? meta.displayOrder ?? 1,
      isActive: block.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this content block?')) return;

    try {
      const response = await fetch(`/api/v1/admin/cms/content-blocks/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchContentBlocks();
      } else {
        alert(data.message || 'Failed to delete content block');
      }
    } catch (error) {
      console.error('Error deleting content block:', error);
      alert('Failed to delete content block');
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/v1/admin/cms/content-blocks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchContentBlocks();
      } else {
        alert(data.message || 'Failed to update content block');
      }
    } catch (error) {
      console.error('Error updating content block:', error);
      alert('Failed to update content block');
    }
  };

  const getContentPreview = (content: string, contentType: string) => {
    if (contentType === 'html') {
      // Strip HTML tags for preview
      const textOnly = content.replace(/<[^>]*>/g, '');
      return textOnly.substring(0, 100) + (textOnly.length > 100 ? '...' : '');
    }
    return content.substring(0, 100) + (content.length > 100 ? '...' : '');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Content Blocks</h1>
          <p className="text-muted-foreground">
            Manage reusable content sections and components
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingBlock(null);
              setForm(initialForm);
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Content Block
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingBlock ? 'Edit Content Block' : 'Add New Content Block'}
              </DialogTitle>
              <DialogDescription>
                Create or modify reusable content sections
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="identifier">Identifier *</Label>
                    <Input
                      id="identifier"
                      value={form.identifier}
                      onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                      placeholder="footer-about, contact-info, etc."
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="content">Content *</Label>
                  <Textarea
                    id="content"
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    rows={8}
                    required
                    placeholder={form.contentType === 'html' ? 
                      '<div><h3>Your HTML content</h3><p>Content goes here...</p></div>' : 
                      'Your text content goes here...'
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contentType">Content Type</Label>
                    <Select value={form.contentType} onValueChange={(value) => setForm({ ...form, contentType: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Plain Text</SelectItem>
                        <SelectItem value="html">HTML</SelectItem>
                        <SelectItem value="markdown">Markdown</SelectItem>
                        <SelectItem value="json">JSON</SelectItem>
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
                        <SelectItem value="header">Header</SelectItem>
                        <SelectItem value="main">Main</SelectItem>
                        <SelectItem value="sidebar">Sidebar</SelectItem>
                        <SelectItem value="footer">Footer</SelectItem>
                        <SelectItem value="global">Global</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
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
                  {submitting ? 'Saving...' : editingBlock ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Content Blocks</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading content blocks...</div>
          ) : contentBlocks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No content blocks found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Identifier</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Content Preview</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contentBlocks.map((block) => (
                  <TableRow key={block.id}>
                    <TableCell>
                      <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                        {block.identifier}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{block.title}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-muted-foreground max-w-xs">
                        {getContentPreview(block.content, block.contentType)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {block.contentType === 'html' ? (
                          <Code className="h-4 w-4 text-orange-600" />
                        ) : (
                          <FileText className="h-4 w-4 text-blue-600" />
                        )}
                        <Badge variant="outline">{block.contentType}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{block.position}</Badge>
                    </TableCell>
                    <TableCell>{block.displayOrder}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Badge variant={block.isActive ? "default" : "secondary"}>
                          {block.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleActive(block.id, block.isActive)}
                        >
                          {block.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(block)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(block.id)}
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