import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile, stat } from "node:fs/promises";
import * as path from "node:path";
import * as os from "node:os";

const execFileAsync = promisify(execFile);

/** Extensions we allow inside ZIPs and as standalone uploads (lowercase with dot). */
export const ALLOWED_MEDIA_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
  ".svg",
  ".mp4",
  ".webm",
  ".mov",
  ".m4v",
]);

const ZIP_ENTRY_LIMIT_FROM_ENV = Number(process.env.MEDIA_ZIP_MAX_ENTRIES ?? "");
export const MAX_ZIP_ENTRIES =
  Number.isFinite(ZIP_ENTRY_LIMIT_FROM_ENV) && ZIP_ENTRY_LIMIT_FROM_ENV > 0
    ? Math.floor(ZIP_ENTRY_LIMIT_FROM_ENV)
    : 2000;
export const MAX_EXTRACTED_FILE_BYTES = 80 * 1024 * 1024;
export const MAX_ZIP_UPLOAD_BYTES = 200 * 1024 * 1024;

function posixBasename(entryPath: string): string {
  const n = entryPath.replace(/\\/g, "/").split("/").filter(Boolean).pop() || "";
  return n;
}

function isSafeRelativePath(p: string): boolean {
  const norm = p.replace(/\\/g, "/");
  if (!norm || norm.startsWith("/") || /^[a-zA-Z]:/.test(norm)) return false;
  const parts = norm.split("/").filter(Boolean);
  for (const part of parts) {
    if (part === ".." || part === ".") return false;
  }
  if (parts.some((x) => x.startsWith("__MACOSX"))) return false;
  return true;
}

function extFromName(name: string): string | null {
  const m = name.match(/(\.[^./\\]+)$/i);
  if (!m) return null;
  const e = m[1].toLowerCase();
  return ALLOWED_MEDIA_EXTENSIONS.has(e) ? e : null;
}

async function unzipWithFflate(buffer: Buffer): Promise<Map<string, Buffer>> {
  const { unzipSync } = await import("fflate");
  const out = unzipSync(new Uint8Array(buffer));
  const map = new Map<string, Buffer>();
  for (const key of Object.keys(out)) {
    if (key.endsWith("/")) continue;
    if (!isSafeRelativePath(key)) continue;
    const u8 = out[key];
    if (!u8 || u8.length === 0) continue;
    const base = posixBasename(key);
    if (base.startsWith(".") || base === ".DS_Store") continue;
    if (!extFromName(base)) continue;
    map.set(key, Buffer.from(u8));
  }
  return map;
}

async function unzipWithSystemUnzip(buffer: Buffer): Promise<Map<string, Buffer>> {
  const root = await mkdtemp(path.join(os.tmpdir(), "sbvzip-"));
  const zipPath = path.join(root, "upload.zip");
  const outDir = path.join(root, "out");
  await mkdir(outDir, { recursive: true });
  await writeFile(zipPath, buffer);
  await execFileAsync("unzip", ["-q", "-o", zipPath, "-d", outDir], {
    maxBuffer: 64 * 1024 * 1024,
  });

  const map = new Map<string, Buffer>();

  async function walk(dir: string, relPrefix: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      const rel = relPrefix ? `${relPrefix}/${ent.name}` : ent.name;
      const posixRel = rel.replace(/\\/g, "/");
      if (ent.isDirectory()) {
        if (ent.name === "__MACOSX") continue;
        await walk(full, rel);
        continue;
      }
      if (!isSafeRelativePath(posixRel)) continue;
      if (ent.name.startsWith(".") || ent.name === ".DS_Store") continue;
      if (!extFromName(ent.name)) continue;
      const st = await stat(full);
      if (st.size > MAX_EXTRACTED_FILE_BYTES) continue;
      map.set(posixRel, await readFile(full));
    }
  }

  await walk(outDir, "");
  await rm(root, { recursive: true, force: true });
  return map;
}

/**
 * Extract image/video files from a ZIP buffer. Returns map of logical path → file bytes.
 * Tries `fflate` first, then the system `unzip` CLI (common on Linux/macOS).
 */
export async function extractMediaFilesFromZip(buffer: Buffer): Promise<Map<string, Buffer>> {
  try {
    return await unzipWithFflate(buffer);
  } catch (fflateErr) {
    try {
      return await unzipWithSystemUnzip(buffer);
    } catch {
      throw new Error(
        `Could not read ZIP: ${fflateErr instanceof Error ? fflateErr.message : String(fflateErr)}. ` +
          "Run `npm install` (for `fflate`) or ensure the `unzip` CLI is available on the server.",
      );
    }
  }
}

/** Flatten ZIP paths to unique basenames; collisions get a random prefix. */
const MAX_TOTAL_UNZIPPED_BYTES = 400 * 1024 * 1024;

export function flattenZipEntries(entries: Map<string, Buffer>): { name: string; buffer: Buffer }[] {
  if (entries.size > MAX_ZIP_ENTRIES) {
    throw new Error(`ZIP contains too many files (max ${MAX_ZIP_ENTRIES}).`);
  }

  const used = new Set<string>();
  const out: { name: string; buffer: Buffer }[] = [];
  let totalBytes = 0;

  for (const [key, buf] of Array.from(entries.entries())) {
    if (buf.length > MAX_EXTRACTED_FILE_BYTES) continue;
    const base = posixBasename(key);
    const ext = extFromName(base);
    if (!ext) continue;
    totalBytes += buf.length;
    if (totalBytes > MAX_TOTAL_UNZIPPED_BYTES) {
      throw new Error("ZIP uncompressed total size is too large.");
    }
    let finalName = base;
    if (used.has(finalName.toLowerCase())) {
      const stem = base.slice(0, -ext.length);
      finalName = `${stem}-${randomSuffix()}${ext}`;
    }
    used.add(finalName.toLowerCase());
    out.push({ name: finalName, buffer: buf });
  }

  return out;
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 10);
}
