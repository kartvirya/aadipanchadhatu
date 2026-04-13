import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomBytes } from "crypto";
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

function getPublicUploadBase(): string {
  // If files are outside /public, expose through API route
  return process.env.FILE_UPLOAD_PUBLIC_BASE || "/api/v1/files";
}

export async function saveUploadedFile(
  file: File,
  directory: string = "uploads"
): Promise<string> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Generate unique filename
  const extension = file.name.split(".").pop();
  const filename = `${randomBytes(16).toString("hex")}.${extension}`;
  const safeDirectory = directory.replace(/^\/+/, "");
  let chosenRoot: string | null = null;

  let lastError: unknown = null;
  for (const rootDir of getUploadRootCandidates()) {
    try {
      const uploadDir = join(rootDir, safeDirectory);
      await mkdir(uploadDir, { recursive: true });
      const filepath = join(uploadDir, filename);
      await writeFile(filepath, buffer);
      chosenRoot = rootDir;
      break;
    } catch (err) {
      lastError = err;
    }
  }

  if (!chosenRoot) {
    throw lastError instanceof Error
      ? lastError
      : new Error("Failed to save uploaded file");
  }

  if (
    process.env.FILE_UPLOAD_ROOT_DIR &&
    chosenRoot !== process.env.FILE_UPLOAD_ROOT_DIR &&
    process.env.NODE_ENV === "production"
  ) {
    console.error(
      `[upload] Saved to "${chosenRoot}" instead of FILE_UPLOAD_ROOT_DIR="${process.env.FILE_UPLOAD_ROOT_DIR}". ` +
        "The configured volume is not writable (e.g. chown for the app user). Files may be lost on redeploy."
    );
  }

  // Always serve through file API route to avoid route collisions
  // like /blogs/<file>.png being interpreted as a page route.
  const base = getPublicUploadBase().replace(/\/+$/, "");
  return `${base}/${safeDirectory}/${filename}`;
}

/** Save raw bytes (e.g. from ZIP extraction) to the same storage as `saveUploadedFile`. */
export async function saveUploadedBuffer(
  buffer: Buffer,
  extension: string,
  directory: string = "uploads"
): Promise<string> {
  const ext = extension.replace(/^\./, "").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const filename = `${randomBytes(16).toString("hex")}.${ext}`;
  const safeDirectory = directory.replace(/^\/+/, "");
  let chosenRoot: string | null = null;
  let lastError: unknown = null;

  for (const rootDir of getUploadRootCandidates()) {
    try {
      const uploadDir = join(rootDir, safeDirectory);
      await mkdir(uploadDir, { recursive: true });
      const filepath = join(uploadDir, filename);
      await writeFile(filepath, buffer);
      chosenRoot = rootDir;
      break;
    } catch (err) {
      lastError = err;
    }
  }

  if (!chosenRoot) {
    throw lastError instanceof Error
      ? lastError
      : new Error("Failed to save uploaded buffer");
  }

  const base = getPublicUploadBase().replace(/\/+$/, "");
  return `${base}/${safeDirectory}/${filename}`;
}

export function validateImageFile(
  file: File,
  options?: {
    requiredDimensions?: { width: number; height: number };
    recommendedDimensions?: { width: number; height: number };
    tolerance?: number; // Percentage tolerance for dimensions (default 10%)
  }
): { valid: boolean; error?: string; dimensions?: { width: number; height: number } } {
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  const tolerance = options?.tolerance || 10;

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: "Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.",
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: "File size exceeds 5MB limit.",
    };
  }

  // Dimension validation will be done client-side using Image object
  return { valid: true };
}

export function validateImageDimensions(
  width: number,
  height: number,
  required?: { width: number; height: number },
  recommended?: { width: number; height: number },
  tolerance: number = 10
): { valid: boolean; error?: string; warning?: string } {
  if (required) {
    const widthDiff = Math.abs(width - required.width) / required.width * 100;
    const heightDiff = Math.abs(height - required.height) / required.height * 100;

    if (widthDiff > tolerance || heightDiff > tolerance) {
      return {
        valid: false,
        error: `Image dimensions must be ${required.width}x${required.height}px (tolerance: ${tolerance}%). Current: ${width}x${height}px`,
      };
    }
  }

  if (recommended) {
    const widthDiff = Math.abs(width - recommended.width) / recommended.width * 100;
    const heightDiff = Math.abs(height - recommended.height) / recommended.height * 100;

    if (widthDiff > tolerance || heightDiff > tolerance) {
      return {
        valid: true,
        warning: `Recommended dimensions: ${recommended.width}x${recommended.height}px. Current: ${width}x${height}px`,
      };
    }
  }

  return { valid: true };
}
