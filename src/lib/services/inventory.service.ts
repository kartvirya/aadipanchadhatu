import { prisma } from "@/lib/db/client";
import { Prisma } from "@prisma/client";
import { getPaginationParams, getPaginationResponse } from "@/lib/utils/pagination";
import { hasAdvancedInventoryColumns } from "@/lib/inventory/schemaSupport";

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
  const advanced = await hasAdvancedInventoryColumns();

  const where: Prisma.ProductWhereInput = {
    // Inventory list should only include products that were explicitly added
    // through at least one inventory transaction.
    inventoryTransactions: {
      some: {},
    },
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
        ...(advanced ? { reservedQuantity: true, availableQuantity: true } : {}),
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
  referenceId?: string,
  variantId?: string
) {
  const advanced = await hasAdvancedInventoryColumns();
  if (variantId) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      select: { id: true, productId: true, stockQuantity: true, name: true, sku: true },
    });
    if (!variant || variant.productId !== productId) {
      throw new Error("Variant not found for selected product");
    }

    let nextVariantQty = variant.stockQuantity;
    if (transactionType === "purchase" || transactionType === "return") {
      nextVariantQty += quantity;
    } else if (transactionType === "adjustment") {
      nextVariantQty = quantity;
    } else if (transactionType === "sale") {
      nextVariantQty += quantity;
    }
    if (nextVariantQty < 0) {
      throw new Error("Insufficient variant stock");
    }

    await prisma.productVariant.update({
      where: { id: variantId },
      data: { stockQuantity: nextVariantQty },
    });

    const transaction = await prisma.inventoryTransaction.create({
      data: {
        productId,
        transactionType,
        quantity: transactionType === "adjustment" ? nextVariantQty : quantity,
        referenceType,
        referenceId,
        notes: `Variant ${variant.name} (${variant.sku})${notes ? ` | ${notes}` : ""}`,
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

  // Get current stock
  const product = (await prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      stockQuantity: true,
      ...(advanced ? { reservedQuantity: true } : {}),
    } as any,
  })) as any;

  if (!product) {
    throw new Error("Product not found");
  }

  // Calculate new quantity
  let newQuantity: number = Number(product.stockQuantity ?? 0);
  const reservedQuantity: number = advanced
    ? Number(product.reservedQuantity ?? 0)
    : 0;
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

  // After a sale, on-hand must not stay below reserved (stale cart holds). Cap reserves to on-hand.
  let effectiveReserved = reservedQuantity;
  if (advanced && transactionType === "sale" && newQuantity < reservedQuantity) {
    effectiveReserved = newQuantity;
  }

  if (newQuantity < effectiveReserved) {
    throw new Error("Adjusted stock cannot be below reserved quantity");
  }

  // Update product stock
  await prisma.product.update({
    where: { id: productId },
    data: {
      stockQuantity: newQuantity,
      ...(advanced
        ? {
            reservedQuantity: effectiveReserved,
            availableQuantity: newQuantity - effectiveReserved,
          }
        : {}),
    },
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
      inventoryTransactions: {
        some: {},
      },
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
  const advanced = await hasAdvancedInventoryColumns();
  if (quantity <= 0) throw new Error("Quantity must be positive");
  if (!advanced) {
    const p = await prisma.product.findUnique({
      where: { id: productId },
      select: { stockQuantity: true },
    });
    return Boolean(p && p.stockQuantity >= quantity);
  }
  const result = await prisma.product.updateMany({
    where: {
      id: productId,
      availableQuantity: {
        gte: quantity,
      },
    },
    data: {
      reservedQuantity: { increment: quantity },
      availableQuantity: { decrement: quantity },
    },
  });
  return result.count === 1;
}

export async function reserveStockForCheckout(
  items: Array<{ productId: string; quantity: number }>,
  sessionId: string,
  ttlMinutes = 30
) {
  const advanced = await hasAdvancedInventoryColumns();
  if (!advanced) {
    for (const item of items) {
      const p = await prisma.product.findUnique({
        where: { id: item.productId },
        select: { stockQuantity: true },
      });
      if (!p || p.stockQuantity < item.quantity) {
        throw new Error("Insufficient stock");
      }
    }
    return;
  }
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
  return prisma.$transaction(async (tx) => {
    for (const item of items) {
      if (item.quantity <= 0) continue;
      const updated = await tx.product.updateMany({
        where: {
          id: item.productId,
          availableQuantity: { gte: item.quantity },
        },
        data: {
          reservedQuantity: { increment: item.quantity },
          availableQuantity: { decrement: item.quantity },
        },
      });
      if (updated.count !== 1) {
        throw new Error("Insufficient stock");
      }

      await tx.inventoryReservation.create({
        data: {
          productId: item.productId,
          sessionId,
          quantity: item.quantity,
          status: "reserved",
          expiresAt,
        },
      });
    }
  });
}

export async function consumeReservationsForOrder(sessionId: string, orderId: string) {
  const advanced = await hasAdvancedInventoryColumns();
  if (!advanced) return;
  return prisma.$transaction(async (tx) => {
    const reservations = await tx.inventoryReservation.findMany({
      where: {
        sessionId,
        status: "reserved",
      },
    });

    for (const reservation of reservations) {
      await tx.product.update({
        where: { id: reservation.productId },
        data: {
          stockQuantity: { decrement: reservation.quantity },
          reservedQuantity: { decrement: reservation.quantity },
        },
      });

      await tx.inventoryReservation.update({
        where: { id: reservation.id },
        data: {
          status: "consumed",
          orderId,
        },
      });
    }
  });
}

export async function releaseReservationsForSession(sessionId: string) {
  const advanced = await hasAdvancedInventoryColumns();
  if (!advanced) return;
  return prisma.$transaction(async (tx) => {
    const reservations = await tx.inventoryReservation.findMany({
      where: {
        sessionId,
        status: "reserved",
      },
    });
    for (const reservation of reservations) {
      await tx.product.update({
        where: { id: reservation.productId },
        data: {
          reservedQuantity: { decrement: reservation.quantity },
          availableQuantity: { increment: reservation.quantity },
        },
      });
      await tx.inventoryReservation.update({
        where: { id: reservation.id },
        data: { status: "released" },
      });
    }
  });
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

/** Sum variant on-hand into parent product (variants are the source of truth for stock). */
export async function syncProductStockFromVariants(productId: string): Promise<void> {
  const variantCount = await prisma.productVariant.count({ where: { productId } });
  if (variantCount === 0) return;

  const advanced = await hasAdvancedInventoryColumns();
  const agg = await prisma.productVariant.aggregate({
    where: { productId },
    _sum: { stockQuantity: true },
  });
  const sumVariants = Number(agg._sum.stockQuantity ?? 0);

  if (!advanced) {
    await prisma.product.update({
      where: { id: productId },
      data: { stockQuantity: sumVariants },
    });
    return;
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { reservedQuantity: true },
  });
  if (!product) return;
  const reserved = Number(product.reservedQuantity ?? 0);
  const available = Math.max(0, sumVariants - reserved);

  await prisma.product.update({
    where: { id: productId },
    data: {
      stockQuantity: sumVariants,
      availableQuantity: available,
    },
  });
}

function orderItemSnapshotVariantId(snapshot: unknown): string | undefined {
  if (!snapshot || typeof snapshot !== "object") return undefined;
  const s = snapshot as Record<string, unknown>;
  const v = s.variantId ?? s.variant_id;
  return typeof v === "string" && v.length > 0 ? v : undefined;
}

/**
 * Apply stock deductions for a paid order if not already recorded.
 * Safe to call on duplicate payment callbacks or for recovery when payment succeeded but inventory failed.
 */
export async function tryFulfillPaidOrderInventory(orderId: string): Promise<void> {
  const orderItems = await prisma.orderItem.findMany({
    where: { orderId },
    orderBy: { createdAt: "asc" },
  });
  if (orderItems.length === 0) {
    return;
  }

  const legacySales = await prisma.inventoryTransaction.findMany({
    where: {
      referenceType: "order",
      referenceId: orderId,
      transactionType: "sale",
    },
    orderBy: { createdAt: "asc" },
  });

  if (legacySales.length >= orderItems.length) {
    return;
  }

  const errors: string[] = [];
  for (let i = 0; i < orderItems.length; i++) {
    const item = orderItems[i];
    const lineRef = `${orderId}:${item.id}`;

    const hasLineRef = await prisma.inventoryTransaction.count({
      where: {
        referenceType: "order",
        referenceId: lineRef,
        transactionType: "sale",
      },
    });
    if (hasLineRef > 0) {
      continue;
    }

    if (i < legacySales.length) {
      continue;
    }

    try {
      const variantId = orderItemSnapshotVariantId(item.productSnapshot);
      if (variantId) {
        await deductVariantStock(variantId, item.quantity, "order", lineRef);
      } else if (item.productId) {
        await deductStock(item.productId, item.quantity, "order", lineRef);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`orderItem ${item.id}: ${msg}`);
      console.error(
        `[inventory] tryFulfillPaidOrderInventory failed for order ${orderId} item ${item.id}:`,
        err
      );
    }
  }

  if (errors.length > 0) {
    console.error(
      `[inventory] tryFulfillPaidOrderInventory incomplete for order ${orderId}: ${errors.join("; ")}`
    );
  }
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

  await syncProductStockFromVariants(variant.productId);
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

  await syncProductStockFromVariants(variant.productId);
}
