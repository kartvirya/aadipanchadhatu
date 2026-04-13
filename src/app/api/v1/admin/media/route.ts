import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { errorResponse, successResponse } from "@/lib/utils/api-response";
import { normalizeMediaDirectory } from "@/lib/utils/media-upload";
import { access, readdir, stat, unlink } from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import { join } from "node:path";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".m4v"]);

type MediaFile = {
  url: string;
  filename: string;
  kind: "image" | "video";
  sizeBytes: number;
  modifiedAt: string;
};

function getUploadRootCandidates(): string[] {
  const candidates: string[] = [];
  if (process.env.FILE_UPLOAD_ROOT_DIR) candidates.push(process.env.FILE_UPLOAD_ROOT_DIR);
  candidates.push("/uploads");
  candidates.push(join(process.cwd(), "public"));
  candidates.push("/tmp/uploads");
  return Array.from(new Set(candidates));
}

function getPublicUploadBase(): string {
  return (process.env.FILE_UPLOAD_PUBLIC_BASE || "/api/v1/files").replace(/\/+$/, "");
}

function getKindFromFilename(filename: string): "image" | "video" | null {
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  if (IMAGE_EXTENSIONS.has(ext)) return "image";
  if (VIDEO_EXTENSIONS.has(ext)) return "video";
  return null;
}

async function canReadPath(path: string): Promise<boolean> {
  try {
    await access(path, fsConstants.R_OK);
    return true;
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return errorResponse("Unauthorized", 401);
    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const directory = normalizeMediaDirectory(request.nextUrl.searchParams.get("directory") || "media");
    const seen = new Set<string>();
    const files: MediaFile[] = [];
    const base = getPublicUploadBase();

    for (const root of getUploadRootCandidates()) {
      const dirPath = join(root, directory);
      if (!(await canReadPath(dirPath))) continue;
      const entries = await readdir(dirPath, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const kind = getKindFromFilename(entry.name);
        if (!kind) continue;
        if (seen.has(entry.name)) continue;
        const filePath = join(dirPath, entry.name);
        const info = await stat(filePath);
        seen.add(entry.name);
        files.push({
          filename: entry.name,
          url: `${base}/${directory}/${entry.name}`,
          kind,
          sizeBytes: info.size,
          modifiedAt: info.mtime.toISOString(),
        });
      }
    }

    files.sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());
    return successResponse({ directory, items: files, total: files.length });
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Failed to list media", 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return errorResponse("Unauthorized", 401);
    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const body = await request.json().catch(() => ({}));
    const directory = normalizeMediaDirectory(String(body?.directory || "media"));
    const deleteAll = Boolean(body?.deleteAll);
    const requestedUrls = Array.isArray(body?.urls) ? body.urls.map((x: unknown) => String(x)) : [];
    const requestedNames = Array.isArray(body?.filenames)
      ? body.filenames.map((x: unknown) => String(x))
      : [];

    const requested = new Set<string>();
    for (const url of requestedUrls) {
      const file = url.split("/").pop();
      if (file) requested.add(file);
    }
    for (const name of requestedNames) {
      if (name) requested.add(name);
    }

    if (!deleteAll && requested.size === 0) {
      return errorResponse("No media selected for deletion", 400);
    }

    let deleted = 0;
    const failed: string[] = [];
    for (const root of getUploadRootCandidates()) {
      const dirPath = join(root, directory);
      if (!(await canReadPath(dirPath))) continue;
      const entries = await readdir(dirPath, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const kind = getKindFromFilename(entry.name);
        if (!kind) continue;
        if (!deleteAll && !requested.has(entry.name)) continue;
        try {
          await unlink(join(dirPath, entry.name));
          deleted += 1;
        } catch {
          failed.push(entry.name);
        }
      }
    }

    return successResponse(
      { deleted, failed, directory },
      deleteAll ? `Deleted ${deleted} media file(s).` : `Deleted ${deleted} selected media file(s).`
    );
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Failed to delete media", 500);
  }
}
