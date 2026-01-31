import { prisma } from "@/lib/db/client";
import { Prisma } from "@prisma/client";
import { getPaginationParams, getPaginationResponse } from "@/lib/utils/pagination";
import { generateOrderNumber } from "@/lib/utils/slug";

export interface OrderFilters {
  userId?: string;
  status?: string;
  paymentStatus?: string;
}

export async function getOrders(
  filters: OrderFilters = {},
  page = 1,
  limit = 20
) {
  const { page: pageNum, limit: limitNum } = getPaginationParams(page, limit);

  const where: Prisma.OrderWhereInput = {
    ...(filters.userId && { userId: filters.userId }),
    ...(filters.status && { status: filters.status }),
    ...(filters.paymentStatus && { paymentStatus: filters.paymentStatus }),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        items: {
          include: {
            product: {
              include: {
                images: {
                  where: { isPrimary: true },
                  take: 1,
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
    prisma.order.count({ where }),
  ]);

  return getPaginationResponse(orders, total, pageNum, limitNum);
}

export async function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
        },
      },
      items: {
        include: {
          product: {
            include: {
              images: true,
            },
          },
        },
      },
    },
  });
}

export async function getOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
        },
      },
      items: {
        include: {
          product: {
            include: {
              images: true,
            },
          },
        },
      },
    },
  });
}

export async function createOrder(data: {
  userId?: string;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    productSnapshot: any;
  }>;
  shippingAddress: any;
  billingAddress: any;
  paymentMethod: string;
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  notes?: string;
}) {
  const orderNumber = generateOrderNumber();
  const totalAmount = data.subtotal + data.shippingCost - data.discountAmount;

  return prisma.order.create({
    data: {
      orderNumber,
      userId: data.userId || null,
      items: {
        create: data.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.unitPrice * item.quantity,
          productSnapshot: item.productSnapshot,
        })),
      },
      shippingAddress: data.shippingAddress,
      billingAddress: data.billingAddress,
      paymentMethod: data.paymentMethod,
      subtotal: data.subtotal,
      shippingCost: data.shippingCost,
      discountAmount: data.discountAmount,
      totalAmount,
      notes: data.notes,
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });
}

export async function updateOrderStatus(
  id: string,
  status: string,
  paymentStatus?: string
) {
  const updateData: Prisma.OrderUpdateInput = {
    status,
    ...(paymentStatus && { paymentStatus }),
  };

  return prisma.order.update({
    where: { id },
    data: updateData,
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });
}

export async function updateOrderPaymentStatus(
  id: string,
  paymentStatus: string,
  esewaTransactionId?: string
) {
  return prisma.order.update({
    where: { id },
    data: {
      paymentStatus,
      ...(esewaTransactionId && { esewaTransactionId }),
    },
  });
}

export async function updateOrderTracking(
  id: string,
  trackingId: string,
  status?: string
) {
  return prisma.order.update({
    where: { id },
    data: {
      eliteLogisticsTrackingId: trackingId,
      ...(status && { eliteLogisticsStatus: status }),
    },
  });
}
