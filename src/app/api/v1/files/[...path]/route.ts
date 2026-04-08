import { NextRequest, NextResponse } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { join, normalize } from "path";

function getUploadRootDir(): string {
  return process.env.FILE_UPLOAD_ROOT_DIR || join(process.cwd(), "public");
}

function getMimeType(filePath: string): string {
  const ext = filePath.toLowerCase().split(".").pop();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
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

    const root = getUploadRootDir();
    const relativePath = normalize(path.join("/")).replace(/^(\.\.(\/|\\|$))+/, "");
    const absolutePath = join(root, relativePath);

    if (!absolutePath.startsWith(root)) {
      return new NextResponse("Invalid path", { status: 400 });
    }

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
    return new NextResponse("Not found", { status: 404 });
  }
}

