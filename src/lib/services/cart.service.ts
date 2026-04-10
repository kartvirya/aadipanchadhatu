import { prisma } from "@/lib/db/client";

export interface CartItem {
  productId: string;
  variantId?: string | null;
  quantity: number;
  unitPrice: number;
  title: string;
  imageUrl?: string;
}

// In-memory cart storage (can be replaced with Redis in production)
const cartStore = new Map<string, CartItem[]>();

function lineKey(productId: string, variantId?: string | null) {
  return `${productId}::${variantId ?? ""}`;
}

export function getCart(sessionId: string): CartItem[] {
  return cartStore.get(sessionId) || [];
}

export function setCart(sessionId: string, items: CartItem[]) {
  cartStore.set(sessionId, items);
}

export function addToCart(sessionId: string, item: CartItem) {
  const cart = getCart(sessionId);
  const key = lineKey(item.productId, item.variantId);
  const existingIndex = cart.findIndex(
    (i) => lineKey(i.productId, i.variantId) === key
  );

  if (existingIndex >= 0) {
    cart[existingIndex].quantity += item.quantity;
    cart[existingIndex].unitPrice = item.unitPrice;
    cart[existingIndex].title = item.title;
    cart[existingIndex].imageUrl = item.imageUrl ?? cart[existingIndex].imageUrl;
  } else {
    cart.push({ ...item, variantId: item.variantId ?? null });
  }

  setCart(sessionId, cart);
  return cart;
}

export function updateCartItem(
  sessionId: string,
  productId: string,
  quantity: number,
  variantId?: string | null
) {
  const cart = getCart(sessionId);
  const key = lineKey(productId, variantId);
  const itemIndex = cart.findIndex((i) => lineKey(i.productId, i.variantId) === key);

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

export function removeFromCart(
  sessionId: string,
  productId: string,
  variantId?: string | null
) {
  const cart = getCart(sessionId);
  const key = lineKey(productId, variantId);
  const filtered = cart.filter((i) => lineKey(i.productId, i.variantId) !== key);
  setCart(sessionId, filtered);
  return filtered;
}

export function clearCart(sessionId: string) {
  cartStore.delete(sessionId);
}

export async function getCartWithProducts(sessionId: string) {
  const cart = getCart(sessionId);
  if (cart.length === 0) return [];

  const productIds = Array.from(new Set(cart.map((item) => item.productId)));
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: {
      images: {
        orderBy: { displayOrder: "asc" },
      },
      variants: true,
    },
  });

  const variantIds = cart.map((c) => c.variantId).filter(Boolean) as string[];
  const variants =
    variantIds.length > 0
      ? await prisma.productVariant.findMany({
          where: { id: { in: variantIds } },
        })
      : [];

  return cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;

      let unit = Number(item.unitPrice);
      let title = item.title;
      let imageUrl = item.imageUrl;
      const v = item.variantId ? variants.find((x) => x.id === item.variantId) : null;
      if (v && v.productId === product.id) {
        unit = Number(v.discountedPrice ?? v.price);
        title = `${product.title} — ${v.name}`;
      } else {
        const price = product.discountedPrice || product.price;
        unit = Number(price);
        title = product.title;
        imageUrl = product.images.find((im) => im.isPrimary)?.imageUrl || product.images[0]?.imageUrl;
      }

      return {
        productId: product.id,
        variantId: item.variantId ?? null,
        quantity: item.quantity,
        unitPrice: unit,
        totalPrice: unit * item.quantity,
        title,
        imageUrl: imageUrl ?? product.images[0]?.imageUrl,
        slug: product.slug,
        product: {
          id: product.id,
          title: product.title,
          slug: product.slug,
          sku: product.sku,
          price: Number(product.price),
          discountedPrice: product.discountedPrice
            ? Number(product.discountedPrice)
            : null,
          stockQuantity: product.stockQuantity,
          freeShipping: product.freeShipping,
        },
      };
    })
    .filter(Boolean);
}
