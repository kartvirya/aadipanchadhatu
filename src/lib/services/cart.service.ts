import { prisma } from "@/lib/db/client";

export interface CartItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  title: string;
  imageUrl?: string;
}

// In-memory cart storage (can be replaced with Redis in production)
const cartStore = new Map<string, CartItem[]>();

export function getCart(sessionId: string): CartItem[] {
  return cartStore.get(sessionId) || [];
}

export function setCart(sessionId: string, items: CartItem[]) {
  cartStore.set(sessionId, items);
}

export function addToCart(sessionId: string, item: CartItem) {
  const cart = getCart(sessionId);
  const existingIndex = cart.findIndex(
    (i) => i.productId === item.productId
  );

  if (existingIndex >= 0) {
    cart[existingIndex].quantity += item.quantity;
  } else {
    cart.push(item);
  }

  setCart(sessionId, cart);
  return cart;
}

export function updateCartItem(
  sessionId: string,
  productId: string,
  quantity: number
) {
  const cart = getCart(sessionId);
  const itemIndex = cart.findIndex((i) => i.productId === productId);

  if (itemIndex >= 0) {
    if (quantity <= 0) {
      cart.splice(itemIndex, 1);
    } else {
      cart[itemIndex].quantity = quantity;
    }
  }

  setCart(sessionId, cart);
  return cart;
}

export function removeFromCart(sessionId: string, productId: string) {
  const cart = getCart(sessionId);
  const filtered = cart.filter((i) => i.productId !== productId);
  setCart(sessionId, filtered);
  return filtered;
}

export function clearCart(sessionId: string) {
  cartStore.delete(sessionId);
}

export async function getCartWithProducts(sessionId: string) {
  const cart = getCart(sessionId);
  const productIds = cart.map((item) => item.productId);

  if (productIds.length === 0) {
    return [];
  }

  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
  });

  return cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      return null;
    }

    const price = product.discountedPrice || product.price;
    return {
      productId: product.id,
      quantity: item.quantity,
      unitPrice: Number(price),
      totalPrice: Number(price) * item.quantity,
      title: product.title,
      imageUrl: product.images[0]?.imageUrl,
      product: {
        id: product.id,
        title: product.title,
        sku: product.sku,
        price: Number(product.price),
        discountedPrice: product.discountedPrice
          ? Number(product.discountedPrice)
          : null,
        stockQuantity: product.stockQuantity,
      },
    };
  }).filter(Boolean);
}
