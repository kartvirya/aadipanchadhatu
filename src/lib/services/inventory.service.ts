import { prisma } from "@/lib/db/client";
import { Prisma } from "@prisma/client";
import { getPaginationParams, getPaginationResponse } from "@/lib/utils/pagination";

export interface InventoryFilters {
  productId?: string;
  lowStock?: boolean;
}

export async function getInventory(
  filters: InventoryFilters = {},
  page = 1,
  limit = 20
) {
  const { page: pageNum, limit: limitNum } = getPaginationParams(page, limit);

  const where: Prisma.ProductWhereInput = {
    ...(filters.productId && { id: filters.productId }),
    ...(filters.lowStock && {
      stockQuantity: {
        lte: prisma.product.fields.lowStockThreshold,
      },
    }),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: {
        id: true,
        sku: true,
        title: true,
        stockQuantity: true,
        lowStockThreshold: true,
        status: true,
      },
      orderBy: { title: "asc" },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
    prisma.product.count({ where }),
  ]);

  return getPaginationResponse(products, total, pageNum, limitNum);
}

export async function getInventoryTransactions(
  productId?: string,
  page = 1,
  limit = 20
) {
  const { page: pageNum, limit: limitNum } = getPaginationParams(page, limit);

  const where: Prisma.InventoryTransactionWhereInput = {
    ...(productId && { productId }),
  };

  const [transactions, total] = await Promise.all([
    prisma.inventoryTransaction.findMany({
      where,
      include: {
        product: {
          select: {
            id: true,
            title: true,
            sku: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
    prisma.inventoryTransaction.count({ where }),
  ]);

  return getPaginationResponse(transactions, total, pageNum, limitNum);
}

export async function adjustInventory(
  productId: string,
  quantity: number,
  transactionType: "purchase" | "adjustment" | "return" | "sale",
  notes?: string,
  createdById?: string,
  referenceType?: string,
  referenceId?: string
) {
  // Get current stock
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  // Calculate new quantity
  let newQuantity = product.stockQuantity;
  if (transactionType === "purchase" || transactionType === "return") {
    newQuantity += quantity;
  } else if (transactionType === "adjustment") {
    newQuantity = quantity; // Adjustment sets absolute value
  } else if (transactionType === "sale") {
    newQuantity += quantity; // quantity is negative for deductStock
  }

  if (newQuantity < 0) {
    throw new Error("Insufficient stock");
  }

  // Update product stock
  await prisma.product.update({
    where: { id: productId },
    data: { stockQuantity: newQuantity },
  });

  // Create transaction record
  const transaction = await prisma.inventoryTransaction.create({
    data: {
      productId,
      transactionType,
      quantity: transactionType === "adjustment" ? newQuantity : quantity,
      referenceType,
      referenceId,
      notes,
      createdById,
    },
    include: {
      product: true,
      createdBy: {
        select: {
          id: true,
          email: true,
          fullName: true,
        },
      },
    },
  });

  return transaction;
}

export async function getLowStockProducts() {
  return prisma.product.findMany({
    where: {
      stockQuantity: {
        lte: prisma.product.fields.lowStockThreshold,
      },
      status: "published",
    },
    select: {
      id: true,
      sku: true,
      title: true,
      stockQuantity: true,
      lowStockThreshold: true,
    },
    orderBy: { stockQuantity: "asc" },
  });
}

export async function reserveStock(productId: string, quantity: number) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  if (product.stockQuantity < quantity) {
    throw new Error("Insufficient stock");
  }

  // In a real system, you might want to create a reservation record
  // For now, we'll just check availability
  return true;
}

export async function deductStock(
  productId: string,
  quantity: number,
  referenceType: string,
  referenceId: string
) {
  return adjustInventory(
    productId,
    -quantity,
    "sale",
    `Stock deducted for ${referenceType}`,
    undefined,
    referenceType,
    referenceId
  );
}

export async function restoreStock(
  productId: string,
  quantity: number,
  referenceType: string,
  referenceId: string
) {
  return adjustInventory(
    productId,
    quantity,
    "return",
    `Stock restored from ${referenceType}`,
    undefined,
    referenceType,
    referenceId
  );
}

export async function deductVariantStock(
  variantId: string,
  quantity: number,
  referenceType: string,
  referenceId: string
) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { product: true },
  });
  if (!variant) throw new Error("Variant not found");
  if (variant.stockQuantity < quantity) throw new Error("Insufficient variant stock");
  await prisma.productVariant.update({
    where: { id: variantId },
    data: { stockQuantity: variant.stockQuantity - quantity },
  });
  await prisma.inventoryTransaction.create({
    data: {
      productId: variant.productId,
      transactionType: "sale",
      quantity: -quantity,
      referenceType,
      referenceId,
      notes: `Variant ${variant.sku} (${variant.name})`,
    },
  });
}

export async function restoreVariantStock(
  variantId: string,
  quantity: number,
  referenceType: string,
  referenceId: string
) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
  });
  if (!variant) throw new Error("Variant not found");
  await prisma.productVariant.update({
    where: { id: variantId },
    data: { stockQuantity: variant.stockQuantity + quantity },
  });
  await prisma.inventoryTransaction.create({
    data: {
      productId: variant.productId,
      transactionType: "return",
      quantity,
      referenceType,
      referenceId,
      notes: `Variant restocked ${variant.sku}`,
    },
  });
}
