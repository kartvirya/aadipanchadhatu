"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Search, Eye, TrendingUp, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SEOManagerProps {
  title: string;
  description: string;
  slug: string;
  featuredImage?: string;
  onTitleChange: (title: string) => void;
  onDescriptionChange: (description: string) => void;
  onSlugChange: (slug: string) => void;
}

export default function SEOManager({
  title,
  description,
  slug,
  featuredImage,
  onTitleChange,
  onDescriptionChange,
  onSlugChange,
}: SEOManagerProps) {
  const [preview, setPreview] = useState({
    title: title || "",
    description: description || "",
    url: slug || "",
  });

  useEffect(() => {
    setPreview({
      title: title || "",
      description: description || "",
      url: slug ? `${typeof window !== "undefined" ? window.location.origin : ""}/blogs/${slug}` : "",
    });
  }, [title, description, slug]);

  const titleLength = preview.title.length;
  const descriptionLength = preview.description.length;
  const titleOptimal = titleLength >= 30 && titleLength <= 60;
  const descriptionOptimal = descriptionLength >= 120 && descriptionLength <= 160;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          SEO Manager
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* SEO Title */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="seo-title">
              SEO Title <span className="text-destructive">*</span>
            </Label>
            <span
              className={cn(
                "text-xs",
                titleOptimal ? "text-green-600" : "text-muted-foreground"
              )}
            >
              {titleLength}/60
            </span>
          </div>
          <Input
            id="seo-title"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Enter SEO title (30-60 characters recommended)"
            className={cn(!titleOptimal && titleLength > 0 && "border-yellow-500")}
          />
          {!titleOptimal && titleLength > 0 && (
            <p className="text-xs text-yellow-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              {titleLength < 30
                ? "Title is too short (recommended: 30-60 characters)"
                : "Title is too long (recommended: 30-60 characters)"}
            </p>
          )}
        </div>

        {/* SEO Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="seo-description">
              SEO Description <span className="text-destructive">*</span>
            </Label>
            <span
              className={cn(
                "text-xs",
                descriptionOptimal ? "text-green-600" : "text-muted-foreground"
              )}
            >
              {descriptionLength}/160
            </span>
          </div>
          <Textarea
            id="seo-description"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Enter SEO description (120-160 characters recommended)"
            rows={3}
            className={cn(!descriptionOptimal && descriptionLength > 0 && "border-yellow-500")}
          />
          {!descriptionOptimal && descriptionLength > 0 && (
            <p className="text-xs text-yellow-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              {descriptionLength < 120
                ? "Description is too short (recommended: 120-160 characters)"
                : "Description is too long (recommended: 120-160 characters)"}
            </p>
          )}
        </div>

        {/* Slug */}
        <div className="space-y-2">
          <Label htmlFor="seo-slug">URL Slug</Label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {typeof window !== "undefined" ? window.location.origin : ""}/blogs/
            </span>
            <Input
              id="seo-slug"
              value={slug}
              onChange={(e) => onSlugChange(e.target.value)}
              placeholder="blog-post-slug"
              className="flex-1"
            />
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Search Engine Preview
          </Label>
          <div className="border border-border rounded-lg p-4 bg-background">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <span className="truncate">{preview.url || "https://example.com/blogs/..."}</span>
                <Search className="w-3 h-3" />
              </div>
              <h3 className="text-xl text-blue-600 hover:underline cursor-pointer line-clamp-1">
                {preview.title || "SEO Title"}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {preview.description || "SEO Description"}
              </p>
              {featuredImage && (
                <div className="mt-2">
                  <img
                    src={featuredImage}
                    alt="Preview"
                    className="w-full h-32 object-cover rounded"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SEO Tips */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            SEO Tips
          </h4>
          <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
            <li>Include your main keyword in the title</li>
            <li>Keep titles between 30-60 characters</li>
            <li>Write compelling descriptions that encourage clicks</li>
            <li>Use a descriptive, keyword-rich slug</li>
            <li>Add a featured image for better social sharing</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
