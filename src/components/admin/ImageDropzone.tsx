"use client";
import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageDropzoneProps {
  onImageAdd: (url: string, altText?: string) => void;
  multiple?: boolean;
  maxImages?: number;
  currentImageCount?: number;
  recommendedDimensions?: { width: number; height: number; label?: string };
  requiredDimensions?: { width: number; height: number; label?: string };
  /** Storage folder for `/api/v1/admin/upload` (e.g. products, blogs, categories). */
  uploadDirectory?: string;
}

export default function ImageDropzone({
  onImageAdd,
  multiple = false,
  maxImages = 5,
  currentImageCount = 0,
  recommendedDimensions,
  requiredDimensions,
  uploadDirectory = "products",
}: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [altText, setAltText] = useState("");

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const validateImageDimensions = async (file: File): Promise<{ valid: boolean; error?: string; warning?: string }> => {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        const width = img.width;
        const height = img.height;

        if (requiredDimensions) {
          const tolerance = 10; // 10% tolerance
          const widthDiff = Math.abs(width - requiredDimensions.width) / requiredDimensions.width * 100;
          const heightDiff = Math.abs(height - requiredDimensions.height) / requiredDimensions.height * 100;

          if (widthDiff > tolerance || heightDiff > tolerance) {
            resolve({
              valid: false,
              error: `Image dimensions must be ${requiredDimensions.width}x${requiredDimensions.height}px (±${tolerance}%). Current: ${width}x${height}px`,
            });
            return;
          }
        }

        if (recommendedDimensions) {
          const tolerance = 10;
          const widthDiff = Math.abs(width - recommendedDimensions.width) / recommendedDimensions.width * 100;
          const heightDiff = Math.abs(height - recommendedDimensions.height) / recommendedDimensions.height * 100;

          if (widthDiff > tolerance || heightDiff > tolerance) {
            resolve({
              valid: true,
              warning: `Recommended dimensions: ${recommendedDimensions.width}x${recommendedDimensions.height}px. Current: ${width}x${height}px`,
            });
            return;
          }
        }

        resolve({ valid: true });
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ valid: false, error: "Failed to load image for dimension validation" });
      };

      img.src = url;
    });
  };

  const uploadFile = async (file: File, customAltText?: string) => {
    setUploading(true);

    try {
      // Validate file before upload
      if (!file || !(file instanceof File)) {
        alert("Invalid file selected");
        return;
      }

      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds 5MB limit");
        return;
      }

      // Check file type
      const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowedTypes.includes(file.type)) {
        alert("Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.");
        return;
      }

      // Validate dimensions if required
      if (requiredDimensions || recommendedDimensions) {
        const dimensionValidation = await validateImageDimensions(file);
        if (!dimensionValidation.valid) {
          alert(dimensionValidation.error || "Image dimension validation failed");
          return;
        }
        if (dimensionValidation.warning) {
          const proceed = confirm(`${dimensionValidation.warning}\n\nDo you want to continue anyway?`);
          if (!proceed) {
            return;
          }
        }
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", uploadDirectory);

      const res = await fetch("/api/v1/admin/upload", {
        method: "POST",
        body: formData,
        // Don't set Content-Type header - browser will set it automatically with boundary
      });

      // Check if response is OK
      if (!res.ok) {
        const contentType = res.headers.get("content-type");
        let errorMessage = `Upload failed: ${res.status} ${res.statusText}`;

        if (contentType && contentType.includes("application/json")) {
          try {
            const errorData = await res.json();
            errorMessage = errorData.message || errorMessage;
          } catch {
            // If JSON parsing fails, use default message
          }
        } else {
          // If response is HTML (error page), try to get text
          const text = await res.text();
          if (text.includes("Unauthorized") || text.includes("401")) {
            errorMessage = "Unauthorized. Please make sure you're logged in as an admin.";
          }
        }

        alert(errorMessage);
        return;
      }

      const data = await res.json();

      if (data.success) {
        onImageAdd(data.data.url, customAltText || altText || file.name);
        if (!customAltText) {
          setImageUrl("");
          setAltText("");
        }
      } else {
        alert(data.message || "Failed to upload image");
      }
    } catch (error: any) {
      console.error("Upload error:", error);
      alert(error.message || "Failed to upload image. Please check your connection.");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      const imageFiles = files.filter((file) => file.type.startsWith("image/"));

      if (imageFiles.length === 0) {
        alert("Please drop image files only");
        return;
      }

      if (!multiple && imageFiles.length > 1) {
        alert("Please drop only one image");
        return;
      }

      // Check max images limit
      if (currentImageCount + imageFiles.length > maxImages) {
        alert(`Maximum ${maxImages} images allowed. You can add ${maxImages - currentImageCount} more.`);
        return;
      }

      for (const file of imageFiles) {
        if (currentImageCount >= maxImages) {
          alert(`Maximum ${maxImages} images reached`);
          break;
        }
        await uploadFile(file, altText);
      }
    },
    [multiple, altText, onImageAdd, maxImages, currentImageCount]
  );

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const imageFiles = Array.from(files).filter((file) => file.type.startsWith("image/"));

    if (imageFiles.length === 0) {
      alert("Please select image files only");
      return;
    }

    if (!multiple && imageFiles.length > 1) {
      alert("Please select only one image");
      return;
    }

    // Check max images limit
    if (currentImageCount + imageFiles.length > maxImages) {
      alert(`Maximum ${maxImages} images allowed. You can add ${maxImages - currentImageCount} more.`);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    for (const file of imageFiles) {
      if (currentImageCount >= maxImages) {
        alert(`Maximum ${maxImages} images reached`);
        break;
      }
      await uploadFile(file);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUrlSubmit = () => {
    if (!imageUrl.trim()) {
      alert("Please enter an image URL");
      return;
    }
    if (currentImageCount >= maxImages) {
      alert(`Maximum ${maxImages} images allowed`);
      return;
    }
    onImageAdd(imageUrl.trim(), altText.trim() || undefined);
    setImageUrl("");
    setAltText("");
  };

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <Card>
        <CardContent className="p-6">
          <div
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
              isDragging
                ? "border-primary bg-primary/10"
                : "border-border hover:border-primary/50 bg-muted/30",
              uploading && "opacity-50 pointer-events-none"
            )}
          >

            {uploading ? (
              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
                <p className="text-sm text-muted-foreground">Uploading...</p>
              </div>
            ) : (
              <>
                <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                
                {/* Dimension Requirements */}
                {(requiredDimensions || recommendedDimensions) && (
                  <div className="mt-4 space-y-2">
                    {requiredDimensions && (
                      <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                        <p className="text-sm font-semibold text-destructive">
                          Required Dimensions: {requiredDimensions.width} × {requiredDimensions.height}px
                        </p>
                        {requiredDimensions.label && (
                          <p className="text-xs text-destructive/80 mt-1">{requiredDimensions.label}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          Images must match these dimensions (±10% tolerance)
                        </p>
                      </div>
                    )}
                    {recommendedDimensions && !requiredDimensions && (
                      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                        <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-500">
                          Recommended Dimensions: {recommendedDimensions.width} × {recommendedDimensions.height}px
                        </p>
                        {recommendedDimensions.label && (
                          <p className="text-xs text-yellow-700/80 dark:text-yellow-500/80 mt-1">
                            {recommendedDimensions.label}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          For best results, use images with these dimensions
                        </p>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="mt-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple={multiple}
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <Button
                    type="button"
                    variant="default"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload from computer
                  </Button>
                  <p className="mt-2 text-sm text-muted-foreground">
                    or drag and drop images here
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    PNG, JPG, GIF, WebP up to 5MB
                  </p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* URL Input Alternative */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm font-medium text-foreground mb-3">
            Or enter image URL
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <Input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleUrlSubmit();
                  }
                }}
              />
            </div>
            <div>
              <Input
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Alt text (optional)"
              />
            </div>
            <div className="md:col-span-3">
              <Button
                type="button"
                variant="secondary"
                onClick={handleUrlSubmit}
                disabled={!imageUrl.trim() || uploading}
                className="w-full"
              >
                Add from URL
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
