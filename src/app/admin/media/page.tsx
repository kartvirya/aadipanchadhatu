"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MEDIA_LIBRARY_DIRECTORIES,
  type MediaLibraryDirectory,
} from "@/lib/media/media-library";
import { Copy, FileArchive, Image as ImageIcon, Upload, Video } from "lucide-react";

type UploadItem = {
  url: string;
  filename: string;
  kind: "image" | "video";
  source: "file" | "zip";
};

type MediaItem = {
  url: string;
  filename: string;
  kind: "image" | "video";
  sizeBytes: number;
  modifiedAt: string;
};

export default function AdminMediaPage() {
  const [directory, setDirectory] = useState<MediaLibraryDirectory>("products");
  const [uploading, setUploading] = useState(false);
  const [lastItems, setLastItems] = useState<UploadItem[]>([]);
  const [lastErrors, setLastErrors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);
  const [deleting, setDeleting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const copyUrl = useCallback((url: string) => {
    void navigator.clipboard.writeText(url);
    setStatusMessage("URL copied to clipboard.");
    window.setTimeout(() => setStatusMessage(null), 2500);
  }, []);

  const loadMedia = useCallback(async () => {
    setMediaLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/media?directory=${encodeURIComponent(directory)}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setStatusMessage(data.message || "Failed to load media library.");
        setMediaItems([]);
        return;
      }
      setMediaItems(Array.isArray(data.data?.items) ? data.data.items : []);
      setSelectedUrls([]);
    } catch {
      setStatusMessage("Failed to load media library.");
      setMediaItems([]);
    } finally {
      setMediaLoading(false);
    }
  }, [directory]);

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploading(true);
    setLastErrors([]);
    try {
      const formData = new FormData();
      formData.append("directory", directory);
      for (const f of files) {
        formData.append("files", f);
      }

      const res = await fetch("/api/v1/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setStatusMessage(data.message || `Upload failed (${res.status})`);
        setLastItems([]);
        return;
      }

      const items = (data.data?.items || []) as UploadItem[];
      const errors = (data.data?.errors || []) as string[];
      setLastItems(items);
      setLastErrors(errors);
      setStatusMessage(data.message || "Upload complete.");
      void loadMedia();
    } catch (e) {
      setStatusMessage(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const toggleSelect = (url: string) => {
    setSelectedUrls((prev) =>
      prev.includes(url) ? prev.filter((x) => x !== url) : [...prev, url]
    );
  };

  const selectAllVisible = () => {
    if (mediaItems.length === 0) return;
    if (selectedUrls.length === mediaItems.length) {
      setSelectedUrls([]);
      return;
    }
    setSelectedUrls(mediaItems.map((item) => item.url));
  };

  const deleteSelected = async () => {
    if (selectedUrls.length === 0) return;
    if (!window.confirm(`Delete ${selectedUrls.length} selected file(s)? This cannot be undone.`)) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch("/api/v1/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ directory, urls: selectedUrls }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setStatusMessage(data.message || "Delete failed.");
        return;
      }
      setStatusMessage(data.message || "Selected media deleted.");
      await loadMedia();
    } finally {
      setDeleting(false);
    }
  };

  const deleteAll = async () => {
    if (mediaItems.length === 0) return;
    if (
      !window.confirm(
        `Delete ALL ${mediaItems.length} media file(s) in "${directory}"? This cannot be undone.`
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch("/api/v1/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ directory, deleteAll: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setStatusMessage(data.message || "Delete all failed.");
        return;
      }
      setStatusMessage(data.message || "All media deleted.");
      await loadMedia();
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Media library</h1>
        {statusMessage && (
          <p className="mt-2 text-sm text-primary font-medium" role="status">
            {statusMessage}
          </p>
        )}
        <p className="text-muted-foreground mt-1">
          Upload images, videos, or a ZIP of media files. Copy URLs into products, blogs, categories,
          banners, and CMS fields.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload</CardTitle>
          <CardDescription>
            Images up to 15MB, videos up to 120MB, ZIP up to 200MB. ZIPs are unpacked; only image and
            video types are kept (JPEG, PNG, WebP, GIF, SVG, MP4, WebM, MOV). ZIPs support up to
            2000 media files per archive.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground block mb-2">Save under folder</label>
            <select
              className="w-full max-w-md border border-border rounded-md px-3 py-2 bg-background text-foreground"
              value={directory}
              onChange={(e) => {
                setDirectory(e.target.value as MediaLibraryDirectory);
              }}
            >
              {MEDIA_LIBRARY_DIRECTORIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground mt-1">
              Set this to <strong>products</strong> when you want SKU filename matching to auto-attach images
              to product records.
            </p>
          </div>

          <div
            onDragEnter={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void uploadFiles(e.dataTransfer.files);
            }}
            className={`border-2 border-dashed rounded-lg p-10 text-center transition-colors ${
              isDragging ? "border-primary bg-primary/5" : "border-border bg-muted/30"
            } ${uploading ? "opacity-60 pointer-events-none" : ""}`}
          >
            <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm text-foreground font-medium mb-2">
              Drag files or a ZIP here, or choose files
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Multiple files supported. Nested folders inside ZIP are flattened to filenames.
            </p>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*,video/*,.zip,application/zip"
              className="hidden"
              onChange={(e) => {
                const fl = e.target.files;
                if (fl?.length) void uploadFiles(fl);
              }}
            />
            <Button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}>
              {uploading ? "Uploading…" : "Choose files"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {(lastItems.length > 0 || lastErrors.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Last upload</CardTitle>
            {lastErrors.length > 0 && (
              <CardDescription className="text-amber-700 dark:text-amber-500">
                {lastErrors.join(" ")}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {lastItems.map((item) => (
                <li
                  key={item.url}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 border border-border rounded-lg p-3 bg-card"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {item.kind === "video" ? (
                      <Video className="w-5 h-5 shrink-0 text-muted-foreground" />
                    ) : (
                      <ImageIcon className="w-5 h-5 shrink-0 text-muted-foreground" />
                    )}
                    {item.source === "zip" ? (
                      <FileArchive className="w-4 h-4 shrink-0 text-muted-foreground" />
                    ) : null}
                    <span className="text-sm font-medium truncate" title={item.filename}>
                      {item.filename}
                    </span>
                  </div>
                  <code className="text-xs break-all text-muted-foreground sm:max-w-[45%]">
                    {item.url}
                  </code>
                  <Button type="button" variant="outline" size="sm" onClick={() => copyUrl(item.url)}>
                    <Copy className="w-4 h-4 mr-1" />
                    Copy URL
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Available media</CardTitle>
          <CardDescription>
            View uploaded media in <strong>{directory}</strong>, select items, and delete selected or all.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" onClick={() => void loadMedia()} disabled={mediaLoading}>
              {mediaLoading ? "Refreshing..." : "Refresh"}
            </Button>
            <Button type="button" variant="outline" onClick={selectAllVisible} disabled={mediaItems.length === 0}>
              {selectedUrls.length === mediaItems.length && mediaItems.length > 0
                ? "Clear selection"
                : "Select all"}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={deleteSelected}
              disabled={selectedUrls.length === 0 || deleting}
            >
              Delete selected ({selectedUrls.length})
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={deleteAll}
              disabled={mediaItems.length === 0 || deleting}
            >
              Delete all in folder
            </Button>
          </div>

          {mediaLoading ? (
            <p className="text-sm text-muted-foreground">Loading media...</p>
          ) : mediaItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">No media found in this folder.</p>
          ) : (
            <ul className="space-y-3">
              {mediaItems.map((item) => (
                <li
                  key={item.url}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 border border-border rounded-lg p-3 bg-card"
                >
                  <label className="flex items-center gap-2 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={selectedUrls.includes(item.url)}
                      onChange={() => toggleSelect(item.url)}
                    />
                    {item.kind === "video" ? (
                      <Video className="w-5 h-5 shrink-0 text-muted-foreground" />
                    ) : (
                      <ImageIcon className="w-5 h-5 shrink-0 text-muted-foreground" />
                    )}
                    <span className="text-sm font-medium truncate" title={item.filename}>
                      {item.filename}
                    </span>
                  </label>
                  <code className="text-xs break-all text-muted-foreground sm:max-w-[45%]">
                    {item.url}
                  </code>
                  <Button type="button" variant="outline" size="sm" onClick={() => copyUrl(item.url)}>
                    <Copy className="w-4 h-4 mr-1" />
                    Copy URL
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
