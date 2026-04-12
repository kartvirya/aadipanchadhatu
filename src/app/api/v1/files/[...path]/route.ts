import { NextRequest, NextResponse } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { basename, join, normalize } from "path";
import { existsSync } from "fs";

function getUploadRootCandidates(): string[] {
  const candidates: string[] = [];
  if (process.env.FILE_UPLOAD_ROOT_DIR) {
    candidates.push(process.env.FILE_UPLOAD_ROOT_DIR);
  }
  if (existsSync("/uploads")) {
    candidates.push("/uploads");
  }
  candidates.push(join(process.cwd(), "public"));
  candidates.push("/tmp/uploads");
  return Array.from(new Set(candidates));
}

function getMimeType(filePath: string): string {
  const ext = filePath.toLowerCase().split(".").pop();
  if (ext === "jpg" || ext === "jpeg" || ext === "jfif") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  if (ext === "svg") return "image/svg+xml";
  return "application/octet-stream";
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    if (!path || path.length === 0) {
      return new NextResponse("Not found", { status: 404 });
    }

    const relativePath = normalize(path.join("/")).replace(/^(\.\.(\/|\\|$))+/, "");

    for (const root of getUploadRootCandidates()) {
      const rawParts = relativePath.split("/").filter(Boolean);
      // Backward compatibility: old URLs were /api/v1/files/uploads/<type>/<file>
      if (root === "/uploads" && rawParts[0] === "uploads") {
        rawParts.shift();
      }
      const safeRelativePath = rawParts.join("/");
      const absolutePath = join(root, safeRelativePath);

      if (!absolutePath.startsWith(root)) continue;

      try {
        await stat(absolutePath);
        const stream = createReadStream(absolutePath);
        return new NextResponse(stream as any, {
          status: 200,
          headers: {
            "Content-Type": getMimeType(absolutePath),
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      } catch {
        // Try next root candidate
      }
    }

    // Blog assets committed under /public/blogs/<filename> (DB still uses blogs/<filename>)
    const parts = relativePath.split("/").filter(Boolean);
    if (parts[0] === "blogs" && parts.length >= 2) {
      const fileOnly = basename(relativePath);
      const publicBlogs = join(process.cwd(), "public", "blogs", fileOnly);
      try {
        await stat(publicBlogs);
        const stream = createReadStream(publicBlogs);
        return new NextResponse(stream as any, {
          status: 200,
          headers: {
            "Content-Type": getMimeType(publicBlogs),
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      } catch {
        // fall through
      }
    }

    return new NextResponse("Not found", { status: 404 });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
