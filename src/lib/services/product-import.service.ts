import { prisma } from "@/lib/db/client";
import { createProductSchema } from "@/lib/validations/product.schema";
import { createProduct, addProductImage } from "@/lib/services/product.service";
import { adjustInventory } from "@/lib/services/inventory.service";
import { generateSlug } from "@/lib/utils/slug";
import { parseCsv } from "@/lib/utils/parse-csv";
import { z } from "zod";
import { Prisma } from "@prisma/client";

const MAX_ROWS = 500;

/**
 * `variant_group_key` may exist in Postgres before `prisma generate` is run.
 * Use raw SQL for read/write so CSV import works with any generated client version.
 */
async function ensureVariantGroupKeyColumnExists(): Promise<void> {
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "public"."products"
    ADD COLUMN IF NOT EXISTS "variant_group_key" TEXT
  `);
}

async function findProductIdByVariantGroupKeyDb(key: string): Promise<string | null> {
  const rows = (await prisma.$queryRawUnsafe(
    `SELECT id::text AS id FROM products WHERE variant_group_key = $1 LIMIT 1`,
    key
  )) as { id: string }[];
  return rows[0]?.id ?? null;
}

async function persistProductVariantGroupKey(productId: string, key: string): Promise<void> {
  // Compare id as text: Prisma/pg drivers bind $2 as text; `id = $2::uuid` can error as text = uuid.
  await prisma.$executeRawUnsafe(
    `UPDATE products SET variant_group_key = $1 WHERE id::text = $2`,
    key,
    String(productId)
  );
}

const HEADER_ALIASES: Record<string, string> = {
  sku: "sku",
  title: "title",
  slug: "slug",
  description: "description",
  shortdescription: "shortDescription",
  short_description: "shortDescription",
  price: "price",
  discountedprice: "discountedPrice",
  discounted_price: "discountedPrice",
  stockquantity: "stockQuantity",
  stock_quantity: "stockQuantity",
  stock: "stockQuantity",
  quantity: "stockQuantity",
  qty: "stockQuantity",
  lowstockthreshold: "lowStockThreshold",
  low_stock_threshold: "lowStockThreshold",
  status: "status",
  categoryid: "categoryId",
  category_id: "categoryId",
  categoryslug: "categorySlug",
  category_slug: "categorySlug",
  brand: "brand",
  freeshipping: "freeShipping",
  free_shipping: "freeShipping",
  weight: "weight",
  length: "length",
  width: "width",
  height: "height",
  metatitle: "metaTitle",
  meta_title: "metaTitle",
  metadescription: "metaDescription",
  meta_description: "metaDescription",
  imageurl: "imageUrl",
  image_url: "imageUrl",
  modelnumber: "modelNumber",
  model_number: "modelNumber",
  modenumber: "modelNumber",
  model: "modelNumber",
  familytitle: "familyTitle",
  family_title: "familyTitle",
  productfamily: "familyTitle",
  product_family: "familyTitle",
};

function normalizeHeader(h: string): string {
  const t = h.trim().toLowerCase().replace(/\s+/g, "");
  return HEADER_ALIASES[t] ?? h.trim();
}

function rowsToObjects(header: string[], dataRows: string[][]): Record<string, string>[] {
  const keys = header.map((h) => normalizeHeader(h));
  return dataRows.map((cells) => {
    const obj: Record<string, string> = {};
    keys.forEach((key, i) => {
      obj[key] = (cells[i] ?? "").trim();
    });
    return obj;
  });
}

function parseBool(v: string | undefined): boolean | undefined {
  if (v === undefined || v === "") return undefined;
  const s = v.trim().toLowerCase();
  if (["true", "1", "yes", "y"].includes(s)) return true;
  if (["false", "0", "no", "n"].includes(s)) return false;
  return undefined;
}

function parseNum(v: string | undefined): number | undefined {
  if (v === undefined || v === "") return undefined;
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : undefined;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInlineMarkdown(text: string): string {
  const escaped = escapeHtml(text);
  return escaped
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim())
    .filter((cell) => cell.length > 0);
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(trimmed);
}

function formatImportedDescription(input: string | undefined): string | undefined {
  const raw = input?.trim();
  if (!raw) return undefined;
  if (/<[a-z][\s\S]*>/i.test(raw)) {
    return raw;
  }

  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      out.push(`<h2>${formatInlineMarkdown(line.slice(3).trim())}</h2>`);
      i += 1;
      continue;
    }

    if (line.startsWith("### ")) {
      out.push(`<h3>${formatInlineMarkdown(line.slice(4).trim())}</h3>`);
      i += 1;
      continue;
    }

    if (/^- /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^- /.test(lines[i].trim())) {
        items.push(`<li>${formatInlineMarkdown(lines[i].trim().replace(/^- /, ""))}</li>`);
        i += 1;
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    if (line.includes("|")) {
      const header = parseTableCells(line);
      const next = i + 1 < lines.length ? lines[i + 1].trim() : "";
      if (header.length > 1 && isTableSeparator(next)) {
        i += 2;
        const rows: string[] = [];
        while (i < lines.length && lines[i].includes("|")) {
          const cells = parseTableCells(lines[i]);
          if (!cells.length) break;
          rows.push(
            `<tr>${cells.map((cell) => `<td>${formatInlineMarkdown(cell)}</td>`).join("")}</tr>`
          );
          i += 1;
        }
        out.push(
          `<table><thead><tr>${header
            .map((cell) => `<th>${formatInlineMarkdown(cell)}</th>`)
            .join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`
        );
        continue;
      }
    }

    const paragraph: string[] = [line];
    while (
      i + 1 < lines.length &&
      lines[i + 1].trim() &&
      !lines[i + 1].trim().startsWith("## ") &&
      !lines[i + 1].trim().startsWith("### ") &&
      !/^- /.test(lines[i + 1].trim())
    ) {
      const next = lines[i + 1].trim();
      if (next.includes("|") && isTableSeparator(lines[i + 2]?.trim() || "")) {
        break;
      }
      paragraph.push(next);
      i += 1;
    }
    out.push(`<p>${formatInlineMarkdown(paragraph.join(" "))}</p>`);
    i += 1;
  }

  return out.join("\n");
}

/** Title without trailing " - Variant" segment (color / spec). */
export function baseTitleFromTitle(title: string): string {
  const t = title.trim();
  const idx = t.lastIndexOf(" - ");
  if (idx <= 0) return t;
  return t.slice(0, idx).trim() || t;
}

/** e.g. FN-BL53-BLACK → BL53; FN-T67-TYPE-CSI → T67 */
export function extractModelFromSku(sku: string): string | null {
  const parts = sku.split("-").filter(Boolean);
  if (parts.length < 2) return null;
  const first = parts[0].toUpperCase();
  if (parts.length >= 3 && /^[A-Z]{1,5}$/i.test(first)) {
    return parts[1].toUpperCase();
  }
  return parts[1].toUpperCase();
}

/** Fallback: first BL53 / M1 style token in short description */
export function extractModelFromShortDescription(shortDesc: string): string | null {
  const s = shortDesc.trim();
  if (!s) return null;
  const m = s.match(/\b([A-Z]{1,4}\d{2,}[A-Z0-9]*)\b/i);
  if (m) return m[1].toUpperCase();
  const m2 = s.match(/\b([A-Z]\d{1,2})\b/i);
  return m2 ? m2[1].toUpperCase() : null;
}

function resolveModelKey(raw: Record<string, string>): string | null {
  const explicit = raw.modelNumber?.trim();
  if (explicit) return explicit.toUpperCase();
  const fromSku = raw.sku ? extractModelFromSku(raw.sku) : null;
  if (fromSku) return fromSku;
  return extractModelFromShortDescription(raw.shortDescription || "");
}

function buildVariantGroupKey(
  brand: string | undefined,
  familyTitle: string,
  modelKey: string
): string {
  const b = (brand ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  const t = familyTitle.trim().toLowerCase().replace(/\s+/g, " ");
  const m = modelKey.trim().toUpperCase();
  return `${b}||${m}||${t}`;
}

function variantOptionName(title: string, familyTitle: string): string {
  const t = title.trim();
  const b = familyTitle.trim();
  if (b && t.toLowerCase().startsWith(b.toLowerCase()) && t.length > b.length) {
    const rest = t.slice(b.length).replace(/^\s*-\s*/, "").trim();
    if (rest) return rest.slice(0, 200);
  }
  const idx = t.lastIndexOf(" - ");
  if (idx > 0) return t.slice(idx + 3).trim().slice(0, 200) || t.slice(0, 200);
  return t.slice(0, 200);
}

async function isSkuTaken(sku: string): Promise<boolean> {
  const [p, v] = await Promise.all([
    prisma.product.findUnique({ where: { sku }, select: { id: true } }),
    prisma.productVariant.findUnique({ where: { sku }, select: { id: true } }),
  ]);
  return Boolean(p || v);
}

async function allocateUniqueVariantSku(desired: string): Promise<string> {
  const base = desired.trim().slice(0, 100) || "variant";
  let candidate = base;
  for (let i = 0; i < 500; i++) {
    if (!(await isSkuTaken(candidate))) return candidate.slice(0, 120);
    candidate = `${base}-${i + 1}`.slice(0, 120);
  }
  return `${base}-${Date.now().toString(36)}`.slice(0, 120);
}

async function allocateUniqueParentSku(modelKey: string): Promise<string> {
  const sanitized = modelKey.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 40) || "MODEL";
  const prefix = `IMP-${sanitized}`.slice(0, 80);
  for (let i = 0; i < 500; i++) {
    const candidate = i === 0 ? prefix : `${prefix}-${i}`;
    if (!(await isSkuTaken(candidate))) return candidate.slice(0, 120);
  }
  return `${prefix}-${Date.now().toString(36)}`.slice(0, 120);
}

type ValidatedProduct = z.infer<typeof createProductSchema>;

export type PreparedCsvRow = {
  rowNum: number;
  raw: Record<string, string>;
  sku: string;
  validated: ValidatedProduct;
  slugBase: string;
  stockQty: number;
  imageUrl?: string;
  modelKey: string | null;
  variantGroupKey: string | null;
  familyTitle: string;
  variantName: string;
};

export const CSV_IMPORT_TEMPLATE = `sku,title,slug,price,stockQuantity,status,categorySlug,shortDescription,description,brand,modelNumber,familyTitle,discountedPrice,lowStockThreshold,freeShipping,weight,imageUrl
SAMPLE-SKU-1,Sample product one - Red,,29.99,10,published,electronics,A short line,Full description text,Acme,MDL-1,Sample product one,,10,false,,https://example.com/image.jpg`;

export type ImportRowError = { row: number; sku?: string; message: string };
export type ImportRowOk = {
  row: number;
  sku: string;
  /** Product id (same for all rows in a variant group) */
  id: string;
  variantId?: string;
};

async function prepareRow(
  raw: Record<string, string>,
  rowNum: number,
  errors: ImportRowError[]
): Promise<PreparedCsvRow | null> {
  const sku = raw.sku?.trim();
  const title = raw.title?.trim();
  if (!sku || !title) {
    errors.push({ row: rowNum, sku, message: "sku and title are required." });
    return null;
  }

  let categoryId: string | null | undefined = raw.categoryId?.trim() || undefined;
  if (!categoryId && raw.categorySlug?.trim()) {
    const cat = await prisma.category.findFirst({
      where: { slug: raw.categorySlug.trim(), isActive: true },
      select: { id: true },
    });
    if (!cat) {
      errors.push({
        row: rowNum,
        sku,
        message: `Unknown categorySlug: "${raw.categorySlug.trim()}"`,
      });
      return null;
    }
    categoryId = cat.id;
  }

  const price = parseNum(raw.price);
  if (price === undefined || price <= 0) {
    errors.push({ row: rowNum, sku, message: "price must be a positive number." });
    return null;
  }

  const stockQty = Math.max(0, Math.floor(parseNum(raw.stockQuantity) ?? 0));
  const lowStock = Math.max(0, Math.floor(parseNum(raw.lowStockThreshold) ?? 10));
  const disc = parseNum(raw.discountedPrice);
  const weight = parseNum(raw.weight);
  const len = parseNum(raw.length);
  const wid = parseNum(raw.width);
  const hgt = parseNum(raw.height);

  let status = (raw.status?.trim().toLowerCase() || "draft") as "draft" | "published" | "archived";
  if (!["draft", "published", "archived"].includes(status)) {
    status = "draft";
  }

  const slugBase = (raw.slug?.trim() || generateSlug(title)).trim() || generateSlug(title);
  let slug = slugBase;
  const freeShip = parseBool(raw.freeShipping) ?? false;

  const payload: z.infer<typeof createProductSchema> = {
    sku,
    title,
    slug,
    price,
    stockQuantity: 0,
    lowStockThreshold: lowStock,
    status,
    categoryId: categoryId && /^[0-9a-f-]{36}$/i.test(categoryId) ? categoryId : undefined,
    brand: raw.brand?.trim() || undefined,
    description: formatImportedDescription(raw.description),
    shortDescription: raw.shortDescription?.trim() || undefined,
    discountedPrice: disc !== undefined && disc > 0 ? disc : undefined,
    freeShipping: freeShip,
    weight: weight !== undefined && weight > 0 ? weight : undefined,
    dimensions:
      len !== undefined &&
      wid !== undefined &&
      hgt !== undefined &&
      len > 0 &&
      wid > 0 &&
      hgt > 0
        ? { length: len, width: wid, height: hgt }
        : undefined,
    metaTitle: raw.metaTitle?.trim() || undefined,
    metaDescription: raw.metaDescription?.trim() || undefined,
  };

  let validated: ValidatedProduct;
  try {
    validated = createProductSchema.parse(payload);
  } catch (e) {
    if (e instanceof z.ZodError) {
      errors.push({
        row: rowNum,
        sku,
        message: e.errors.map((x) => `${x.path.join(".")}: ${x.message}`).join("; "),
      });
      return null;
    }
    throw e;
  }

  const modelKey = resolveModelKey(raw);
  const familyTitle =
    raw.familyTitle?.trim() || baseTitleFromTitle(title);
  const variantGroupKey = modelKey ? buildVariantGroupKey(validated.brand, familyTitle, modelKey) : null;
  const variantName = variantOptionName(title, familyTitle);

  return {
    rowNum,
    raw,
    sku,
    validated,
    slugBase,
    stockQty,
    imageUrl: raw.imageUrl?.trim() || undefined,
    modelKey,
    variantGroupKey,
    familyTitle,
    variantName,
  };
}

async function createProductWithSlugRetry(
  productData: Prisma.ProductCreateInput,
  slugBase: string
): Promise<{ id: string }> {
  let slug = (productData.slug as string) || slugBase;
  for (let attempt = 0; attempt < 6; attempt++) {
    productData.slug = attempt === 0 ? slug : `${slugBase}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      return (await createProduct(productData)) as { id: string };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code !== "P2002" || attempt === 5) throw err;
    }
  }
  throw new Error("Could not allocate unique slug");
}

async function addVariantAndStock(
  productId: string,
  row: PreparedCsvRow,
  isDefault: boolean,
  displayOrder: number,
  adminUserId: string,
  errors: ImportRowError[]
) {
  const vSku = await allocateUniqueVariantSku(row.sku);
  const priceDec = new Prisma.Decimal(row.validated.price);
  const discDec =
    row.validated.discountedPrice != null && row.validated.discountedPrice > 0
      ? new Prisma.Decimal(row.validated.discountedPrice)
      : null;

  if (isDefault) {
    await prisma.productVariant.updateMany({
      where: { productId, isDefault: true },
      data: { isDefault: false },
    });
  }

  const variant = await prisma.productVariant.create({
    data: {
      productId,
      sku: vSku,
      name: row.variantName,
      attributes: { option: row.variantName } as Prisma.InputJsonValue,
      price: priceDec,
      discountedPrice: discDec,
      stockQuantity: 0,
      isDefault,
      displayOrder,
    },
  });

  if (row.stockQty > 0) {
    try {
      await adjustInventory(
        productId,
        row.stockQty,
        "purchase",
        `Bulk CSV import (row ${row.rowNum})`,
        adminUserId,
        undefined,
        undefined,
        variant.id
      );
    } catch (invErr) {
      errors.push({
        row: row.rowNum,
        sku: row.sku,
        message: `Variant created but stock failed: ${(invErr as Error).message}`,
      });
    }
  }

  return variant;
}

async function attachRowImage(productId: string, row: PreparedCsvRow, isPrimary: boolean) {
  const url = row.imageUrl;
  if (!url) return;
  try {
    await addProductImage(productId, url, row.validated.title, isPrimary);
  } catch {
    /* optional */
  }
}

export async function importProductsFromCsvText(
  csvText: string,
  adminUserId: string
): Promise<{ created: ImportRowOk[]; errors: ImportRowError[] }> {
  const created: ImportRowOk[] = [];
  const errors: ImportRowError[] = [];

  await ensureVariantGroupKeyColumnExists();

  const grid = parseCsv(csvText);
  if (grid.length < 2) {
    errors.push({ row: 1, message: "CSV must include a header row and at least one data row." });
    return { created, errors };
  }

  const [headerRow, ...bodyRows] = grid;
  if (bodyRows.length > MAX_ROWS) {
    errors.push({
      row: 0,
      message: `Too many rows (max ${MAX_ROWS}). Split into multiple files.`,
    });
    return { created, errors };
  }

  const objects = rowsToObjects(headerRow, bodyRows);
  const prepared: PreparedCsvRow[] = [];

  for (let i = 0; i < objects.length; i++) {
    const rowNum = i + 2;
    const raw = objects[i];
    const hasAnyValue = Object.values(raw).some((v) => String(v).trim() !== "");
    if (!hasAnyValue) continue;

    try {
      const row = await prepareRow(raw, rowNum, errors);
      if (row) prepared.push(row);
    } catch (e) {
      errors.push({
        row: rowNum,
        sku: raw.sku,
        message: (e as Error).message || "Unexpected error.",
      });
    }
  }

  const groups = new Map<string, PreparedCsvRow[]>();
  for (const row of prepared) {
    const key = row.variantGroupKey ?? `__solo__${row.rowNum}__${row.sku}`;
    const list = groups.get(key) ?? [];
    list.push(row);
    groups.set(key, list);
  }

  for (const [, rows] of Array.from(groups.entries())) {
    rows.sort((a, b) => a.rowNum - b.rowNum);
  }

  for (const [, rows] of Array.from(groups.entries())) {
    const multi = rows.length > 1;
    const mergeableKey = rows[0].variantGroupKey;

    try {
      if (!multi && !mergeableKey) {
        await importSingleStandalone(rows[0], adminUserId, created, errors);
        continue;
      }

      if (!multi && mergeableKey) {
        const existingId = await findProductIdByVariantGroupKeyDb(mergeableKey);
        if (existingId) {
          const prevCount = await prisma.productVariant.count({
            where: { productId: existingId },
          });
          const ord =
            (await prisma.productVariant.aggregate({
              where: { productId: existingId },
              _max: { displayOrder: true },
            }))._max.displayOrder ?? -1;
          const v = await addVariantAndStock(
            existingId,
            rows[0],
            prevCount === 0,
            ord + 1,
            adminUserId,
            errors
          );
          await attachRowImage(existingId, rows[0], false);
          created.push({
            row: rows[0].rowNum,
            sku: rows[0].sku,
            id: existingId,
            variantId: v.id,
          });
        } else {
          await importSingleWithGroupKey(rows[0], mergeableKey, adminUserId, created, errors);
        }
        continue;
      }

      // multi-row group
      const key = mergeableKey!;
      const existingId = await findProductIdByVariantGroupKeyDb(key);

      if (existingId) {
        let ord =
          (await prisma.productVariant.aggregate({
            where: { productId: existingId },
            _max: { displayOrder: true },
          }))._max.displayOrder ?? -1;
        for (const row of rows) {
          ord += 1;
          const v = await addVariantAndStock(existingId, row, false, ord, adminUserId, errors);
          await attachRowImage(existingId, row, false);
          created.push({ row: row.rowNum, sku: row.sku, id: existingId, variantId: v.id });
        }
        continue;
      }

      const first = rows[0];
      const parentSku = await allocateUniqueParentSku(first.modelKey!);
      const slugBase = first.slugBase;
      let slug = slugBase;

      const productData: Prisma.ProductCreateInput = {
        sku: parentSku,
        title: first.familyTitle,
        slug,
        price: first.validated.price,
        stockQuantity: 0,
        lowStockThreshold: first.validated.lowStockThreshold,
        status: first.validated.status,
        freeShipping: first.validated.freeShipping ?? false,
      };
      if (first.validated.description) productData.description = first.validated.description;
      if (first.validated.shortDescription)
        productData.shortDescription = first.validated.shortDescription;
      if (first.validated.discountedPrice)
        productData.discountedPrice = first.validated.discountedPrice;
      if (first.validated.brand) productData.brand = first.validated.brand;
      if (first.validated.weight) productData.weight = first.validated.weight;
      if (first.validated.dimensions) productData.dimensions = first.validated.dimensions;
      if (first.validated.metaTitle) productData.metaTitle = first.validated.metaTitle;
      if (first.validated.metaDescription)
        productData.metaDescription = first.validated.metaDescription;
      if (first.validated.categoryId) {
        productData.category = { connect: { id: first.validated.categoryId } };
      }

      let product: { id: string };
      try {
        product = await createProductWithSlugRetry(productData, slugBase);
      } catch (err) {
        for (const row of rows) {
          errors.push({
            row: row.rowNum,
            sku: row.sku,
            message: (err as Error).message || "Failed to create grouped product.",
          });
        }
        continue;
      }

      await persistProductVariantGroupKey(product.id, key);

      await attachRowImage(product.id, first, true);
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const v = await addVariantAndStock(product.id, row, i === 0, i, adminUserId, errors);
        if (i > 0) await attachRowImage(product.id, row, false);
        created.push({ row: row.rowNum, sku: row.sku, id: product.id, variantId: v.id });
      }
    } catch (e) {
      for (const row of rows) {
        errors.push({
          row: row.rowNum,
          sku: row.sku,
          message: (e as Error).message || "Group import failed.",
        });
      }
    }
  }

  return { created, errors };
}

async function importSingleStandalone(
  row: PreparedCsvRow,
  adminUserId: string,
  created: ImportRowOk[],
  errors: ImportRowError[]
) {
  const { validated, slugBase, raw, rowNum, stockQty } = row;
  const productData: Prisma.ProductCreateInput = {
    sku: validated.sku,
    title: validated.title,
    slug: validated.slug,
    price: validated.price,
    stockQuantity: 0,
    lowStockThreshold: validated.lowStockThreshold,
    status: validated.status,
    freeShipping: validated.freeShipping ?? false,
  };
  if (validated.description) productData.description = validated.description;
  if (validated.shortDescription) productData.shortDescription = validated.shortDescription;
  if (validated.discountedPrice) productData.discountedPrice = validated.discountedPrice;
  if (validated.brand) productData.brand = validated.brand;
  if (validated.weight) productData.weight = validated.weight;
  if (validated.dimensions) productData.dimensions = validated.dimensions;
  if (validated.metaTitle) productData.metaTitle = validated.metaTitle;
  if (validated.metaDescription) productData.metaDescription = validated.metaDescription;
  if (validated.categoryId) {
    productData.category = { connect: { id: validated.categoryId } };
  }

  let product: { id: string };
  try {
    product = await createProductWithSlugRetry(productData, slugBase);
  } catch (err) {
    errors.push({
      row: rowNum,
      sku: row.sku,
      message: (err as Error).message || "Duplicate SKU or slug.",
    });
    return;
  }

  await attachRowImage(product.id, row, true);

  if (stockQty > 0) {
    try {
      await adjustInventory(
        product.id,
        stockQty,
        "purchase",
        `Bulk CSV import (row ${rowNum})`,
        adminUserId
      );
    } catch (invErr) {
      errors.push({
        row: rowNum,
        sku: row.sku,
        message: `Product created but stock failed: ${(invErr as Error).message}`,
      });
    }
  }

  created.push({ row: rowNum, sku: validated.sku, id: product.id });
}

async function importSingleWithGroupKey(
  row: PreparedCsvRow,
  key: string,
  adminUserId: string,
  created: ImportRowOk[],
  errors: ImportRowError[]
) {
  const { validated, slugBase, rowNum, stockQty, familyTitle } = row;
  const uniqueProductSku = await allocateUniqueVariantSku(validated.sku);
  const productData: Prisma.ProductCreateInput = {
    sku: uniqueProductSku,
    title: familyTitle,
    slug: validated.slug,
    price: validated.price,
    stockQuantity: 0,
    lowStockThreshold: validated.lowStockThreshold,
    status: validated.status,
    freeShipping: validated.freeShipping ?? false,
  };
  if (validated.description) productData.description = validated.description;
  if (validated.shortDescription) productData.shortDescription = validated.shortDescription;
  if (validated.discountedPrice) productData.discountedPrice = validated.discountedPrice;
  if (validated.brand) productData.brand = validated.brand;
  if (validated.weight) productData.weight = validated.weight;
  if (validated.dimensions) productData.dimensions = validated.dimensions;
  if (validated.metaTitle) productData.metaTitle = validated.metaTitle;
  if (validated.metaDescription) productData.metaDescription = validated.metaDescription;
  if (validated.categoryId) {
    productData.category = { connect: { id: validated.categoryId } };
  }

  let product: { id: string };
  try {
    product = await createProductWithSlugRetry(productData, slugBase);
  } catch (err) {
    errors.push({
      row: rowNum,
      sku: row.sku,
      message: (err as Error).message || "Duplicate SKU or slug.",
    });
    return;
  }

  await persistProductVariantGroupKey(product.id, key);

  await attachRowImage(product.id, row, true);

  if (stockQty > 0) {
    try {
      await adjustInventory(
        product.id,
        stockQty,
        "purchase",
        `Bulk CSV import (row ${rowNum})`,
        adminUserId
      );
    } catch (invErr) {
      errors.push({
        row: rowNum,
        sku: row.sku,
        message: `Product created but stock failed: ${(invErr as Error).message}`,
      });
    }
  }

  created.push({ row: rowNum, sku: validated.sku, id: product.id });
}
