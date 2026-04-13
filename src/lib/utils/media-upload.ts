import { saveUploadedFile, saveUploadedBuffer } from "@/lib/utils/file-upload";
import { prisma } from "@/lib/db/client";
import {
  extractMediaFilesFromZip,
  flattenZipEntries,
  MAX_ZIP_UPLOAD_BYTES,
} from "@/lib/utils/unzip-media";
import {
  MEDIA_LIBRARY_DIRECTORIES,
  type MediaLibraryDirectory,
} from "@/lib/media/media-library";

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_VIDEO_BYTES = 120 * 1024 * 1024;

const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);

function isZipFile(file: File): boolean {
  const n = file.name.toLowerCase();
  return n.endsWith(".zip") || file.type === "application/zip" || file.type === "application/x-zip-compressed";
}

export function normalizeMediaDirectory(raw: string | undefined): MediaLibraryDirectory {
  const d = (raw || "media").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  return (MEDIA_LIBRARY_DIRECTORIES as readonly string[]).includes(d)
    ? (d as MediaLibraryDirectory)
    : "media";
}

export type UploadedMediaItem = {
  url: string;
  filename: string;
  kind: "image" | "video";
  source: "file" | "zip";
};

export type ProductMediaAutoLinkSummary = {
  linked: number;
  unmatched: number;
  skippedDuplicates: number;
  notes: string[];
};

export async function processMediaUploads(
  files: File[],
  directory: MediaLibraryDirectory
): Promise<{ items: UploadedMediaItem[]; errors: string[] }> {
  const items: UploadedMediaItem[] = [];
  const errors: string[] = [];

  for (const file of files) {
    if (!file || !(file instanceof File) || file.size === 0) {
      errors.push("Skipped an empty or invalid file.");
      continue;
    }

    if (isZipFile(file)) {
      if (file.size > MAX_ZIP_UPLOAD_BYTES) {
        errors.push(`ZIP "${file.name}" exceeds ${Math.round(MAX_ZIP_UPLOAD_BYTES / (1024 * 1024))}MB.`);
        continue;
      }
      try {
        const buf = Buffer.from(await file.arrayBuffer());
        const map = await extractMediaFilesFromZip(buf);
        const flat = flattenZipEntries(map);
        if (flat.length === 0) {
          errors.push(`ZIP "${file.name}" had no supported image or video files.`);
          continue;
        }
        for (const { name, buffer } of flat) {
          const ext = name.match(/(\.[^.]+)$/i)?.[1]?.toLowerCase() || "";
          const isVid = [".mp4", ".webm", ".mov", ".m4v"].includes(ext);
          try {
            const url = await saveUploadedBuffer(buffer, ext.replace(".", "") || "bin", directory);
            items.push({
              url,
              filename: name,
              kind: isVid ? "video" : "image",
              source: "zip",
            });
          } catch (e) {
            errors.push(
              `Failed to save "${name}" from ZIP: ${e instanceof Error ? e.message : String(e)}`,
            );
          }
        }
      } catch (e) {
        errors.push(
          `ZIP "${file.name}": ${e instanceof Error ? e.message : String(e)}`,
        );
      }
      continue;
    }

    if (IMAGE_TYPES.has(file.type)) {
      if (file.size > MAX_IMAGE_BYTES) {
        errors.push(`Image "${file.name}" exceeds ${MAX_IMAGE_BYTES / (1024 * 1024)}MB.`);
        continue;
      }
      try {
        const url = await saveUploadedFile(file, directory);
        items.push({
          url,
          filename: file.name,
          kind: "image",
          source: "file",
        });
      } catch (e) {
        errors.push(`Image "${file.name}": ${e instanceof Error ? e.message : String(e)}`);
      }
      continue;
    }

    if (VIDEO_TYPES.has(file.type)) {
      if (file.size > MAX_VIDEO_BYTES) {
        errors.push(`Video "${file.name}" exceeds ${MAX_VIDEO_BYTES / (1024 * 1024)}MB.`);
        continue;
      }
      try {
        const url = await saveUploadedFile(file, directory);
        items.push({
          url,
          filename: file.name,
          kind: "video",
          source: "file",
        });
      } catch (e) {
        errors.push(`Video "${file.name}": ${e instanceof Error ? e.message : String(e)}`);
      }
      continue;
    }

    errors.push(
      `Unsupported file "${file.name}" (${file.type || "unknown type"}). Use images, common video formats, or ZIP.`,
    );
  }

  return { items, errors };
}

function filenameStem(name: string): string {
  return name.replace(/\.[^.]+$/, "");
}

function toAltTextFromFilename(name: string): string {
  return filenameStem(name)
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pickProductBySkuPrefix(
  filename: string,
  skuToProduct: Array<{ productId: string; sku: string }>
): { id: string; sku: string } | null {
  const stem = filenameStem(filename).toLowerCase();
  const candidates = skuToProduct
    .filter((p) => stem.startsWith(p.sku.toLowerCase()))
    .sort((a, b) => b.sku.length - a.sku.length);
  const best = candidates[0];
  return best ? { id: best.productId, sku: best.sku } : null;
}

/**
 * If uploading to "products", auto-attach uploaded image URLs when filename starts with SKU.
 * Example: SKU "asdfkasdf-asdfasdf-dfasd" matches files like
 * "asdfkasdf-asdfasdf-dfasd-front.jpg", "...-1.webp", etc.
 */
export async function autoAttachUploadedImagesToProductsBySku(
  items: UploadedMediaItem[],
  directory: MediaLibraryDirectory
): Promise<ProductMediaAutoLinkSummary> {
  const imageItems = items.filter((i) => i.kind === "image");
  if (directory !== "products" || imageItems.length === 0) {
    return { linked: 0, unmatched: 0, skippedDuplicates: 0, notes: [] };
  }

  const products = await prisma.product.findMany({
    select: { id: true, sku: true },
  });
  const variants = await prisma.productVariant.findMany({
    select: { productId: true, sku: true },
  });
  const skuToProduct = [
    ...products.map((p) => ({ productId: p.id, sku: p.sku })),
    ...variants.map((v) => ({ productId: v.productId, sku: v.sku })),
  ];

  const state = new Map<
    string,
    { nextDisplayOrder: number; hasPrimary: boolean }
  >();
  const notes: string[] = [];
  let linked = 0;
  let unmatched = 0;
  let skippedDuplicates = 0;

  for (const item of imageItems) {
    const product = pickProductBySkuPrefix(item.filename, skuToProduct);
    if (!product) {
      unmatched += 1;
      continue;
    }

    const exists = await prisma.productImage.findFirst({
      where: { productId: product.id, imageUrl: item.url },
      select: { id: true },
    });
    if (exists) {
      skippedDuplicates += 1;
      continue;
    }

    if (!state.has(product.id)) {
      const agg = await prisma.productImage.aggregate({
        where: { productId: product.id },
        _max: { displayOrder: true },
        _count: { _all: true },
      });
      const hasPrimary =
        (await prisma.productImage.count({
          where: { productId: product.id, isPrimary: true },
        })) > 0;
      state.set(product.id, {
        nextDisplayOrder: (agg._max.displayOrder ?? -1) + 1,
        hasPrimary: hasPrimary || (agg._count._all ?? 0) > 0,
      });
    }

    const s = state.get(product.id)!;
    const isPrimary = !s.hasPrimary;

    await prisma.productImage.create({
      data: {
        productId: product.id,
        imageUrl: item.url,
        altText: toAltTextFromFilename(item.filename),
        displayOrder: s.nextDisplayOrder,
        isPrimary,
      },
    });

    s.nextDisplayOrder += 1;
    s.hasPrimary = true;
    linked += 1;
    notes.push(`${item.filename} -> ${product.sku}`);
  }

  return { linked, unmatched, skippedDuplicates, notes };
}
