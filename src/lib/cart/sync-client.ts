import type { AppDispatch } from "@/redux/store";
import { replaceCartItems } from "@/redux/features/cart-slice";
import toast from "react-hot-toast";

type ServerCartLine = {
  productId: string;
  variantId?: string | null;
  quantity: number;
  unitPrice: number;
  title: string;
  imageUrl?: string | null;
  slug?: string;
  product?: { freeShipping?: boolean };
};

function mapLine(line: ServerCartLine) {
  const img = line.imageUrl || "/images/products/placeholder.png";
  const unit = Number(line.unitPrice);
  return {
    id: line.productId,
    variantId: line.variantId ?? null,
    title: line.title,
    price: unit,
    discountedPrice: unit,
    quantity: line.quantity,
    slug: line.slug,
    freeShipping: Boolean(line.product?.freeShipping),
    imgs: { thumbnails: [img], previews: [img] },
  };
}

export async function syncCartFromServer(dispatch: AppDispatch) {
  try {
    const res = await fetch("/api/v1/cart", { credentials: "include" });
    const json = await res.json();
    if (!json.success || !Array.isArray(json.data)) return;
    dispatch(replaceCartItems(json.data.map(mapLine)));
  } catch {
    /* ignore */
  }
}

export async function addProductToServerCart(
  productId: string,
  quantity = 1,
  variantId?: string | null
) {
  const res = await fetch("/api/v1/cart/add", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      productId,
      quantity,
      variantId: variantId ?? undefined,
    }),
  });
  const json = await res.json();
  if (!json.success) {
    throw new Error(json.message || "Could not add to cart");
  }
  toast.success("Added to cart");
  return json.data as ServerCartLine[];
}

export async function clearServerCart() {
  await fetch("/api/v1/cart/clear", { method: "DELETE", credentials: "include" });
}
