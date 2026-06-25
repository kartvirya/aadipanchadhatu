"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, ChevronUp, Star } from "lucide-react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { Product } from "@/types/product";
import { fetchProducts } from "@/lib/api/client";
import {
  addProductToServerCart,
  syncCartFromServer,
} from "@/lib/cart/sync-client";
import { addItemToWishlist } from "@/redux/features/wishlist-slice";
import ProductImageWatermark from "@/components/Common/ProductImageWatermark";
import { SITE_TIKTOK, SITE_TIKTOK_URL } from "@/lib/site-metadata";

function FeedSlide({ product, isActive }: { product: Product; isActive: boolean }) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [adding, setAdding] = useState(false);

  const imageUrl =
    product.images?.[0]?.imageUrl ||
    product.imgs?.previews?.[0] ||
    "/images/products/placeholder.png";

  const price = Number(product.price);
  const discounted = product.discountedPrice ? Number(product.discountedPrice) : null;
  const hasDiscount = discounted !== null && discounted < price;

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addProductToServerCart(String(product.id), 1);
      await syncCartFromServer(dispatch);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Could not add to cart");
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    try {
      const response = await fetch("/api/v1/user/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: product.id }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to add to wishlist");
      }
      dispatch(
        addItemToWishlist({
          ...product,
          status: "available",
          quantity: 1,
        })
      );
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Please login to save items");
    }
  };

  return (
    <div className="aadi-feed-slide relative h-[100dvh] w-full shrink-0 snap-start">
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${isActive ? "opacity-100" : "opacity-60"}`}
      >
        <div className="relative h-full w-full bg-gradient-to-b from-ink via-surface to-ink">
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            priority={isActive}
            sizes="100vw"
            className="object-contain object-center p-6 pb-48"
          />
          <ProductImageWatermark />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
        </div>
      </div>

      {product.offerBadge ? (
        <span className="absolute left-4 top-20 z-10 rounded-full bg-gold/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-sm">
          {product.offerBadge}
        </span>
      ) : null}

      <div className="absolute right-3 bottom-36 z-10 flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={() => void handleWishlist()}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/30 text-cream backdrop-blur-md transition-transform hover:scale-110 active:scale-95"
          aria-label="Add to wishlist"
        >
          <Heart className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => router.push(`/shop-details/${product.slug || product.id}`)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/30 text-cream backdrop-blur-md transition-transform hover:scale-110 active:scale-95"
          aria-label="View details"
        >
          <ShoppingBag className="h-5 w-5" />
        </button>
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-ink via-ink/95 to-transparent px-4 pb-8 pt-16">
        <div className="mb-3 flex items-center gap-2">
          <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
            Panchadhatu
          </span>
          {product.averageRating ? (
            <span className="flex items-center gap-1 text-xs text-cream-muted">
              <Star className="h-3 w-3 fill-gold text-gold" />
              {Number(product.averageRating).toFixed(1)}
            </span>
          ) : null}
        </div>

        <h2 className="font-display mb-1 text-xl font-semibold leading-tight text-cream">
          {product.title}
        </h2>

        <div className="mb-4 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-gold">
            Rs {(hasDiscount ? discounted : price).toFixed(2)}
          </span>
          {hasDiscount ? (
            <span className="text-sm text-cream-muted line-through">Rs {price.toFixed(2)}</span>
          ) : null}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => void handleAddToCart()}
            disabled={adding}
            className="aadi-btn-primary flex-1 py-3.5 disabled:opacity-60"
          >
            {adding ? "Adding…" : "Add to Cart"}
          </button>
          <Link
            href={`/shop-details/${product.slug || product.id}`}
            className="aadi-btn-outline flex-1 py-3.5 text-center"
          >
            Buy Now
          </Link>
        </div>

        <p className="mt-3 text-center text-[11px] text-cream-muted">
          Follow us on TikTok{" "}
          <a
            href={SITE_TIKTOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gold hover:underline"
          >
            {SITE_TIKTOK}
          </a>
        </p>
      </div>
    </div>
  );
}

export default function ProductFeed() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetchProducts({ limit: 20, inStock: true, sort: "-createdAt" });
        if (response.success && Array.isArray(response.data)) {
          setProducts(response.data);
        }
      } catch (e) {
        console.error("Failed to load feed products", e);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const index = Math.round(el.scrollTop / el.clientHeight);
    setActiveIndex(index);
  }, []);

  const scrollToPrev = () => {
    containerRef.current?.scrollBy({ top: -window.innerHeight, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-ink">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-gold border-t-transparent" />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex h-[100dvh] flex-col items-center justify-center gap-4 bg-ink px-6 text-center">
        <p className="font-display text-xl text-cream">No products yet</p>
        <Link href="/shop-with-sidebar" className="aadi-btn-primary">
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="relative h-[100dvh] bg-ink">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="aadi-product-feed h-full overflow-y-scroll no-scrollbar"
      >
        {products.map((product, i) => (
          <FeedSlide key={product.id} product={product} isActive={i === activeIndex} />
        ))}
      </div>

      {activeIndex > 0 && (
        <button
          type="button"
          onClick={scrollToPrev}
          className="absolute right-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/40 text-cream backdrop-blur-md"
          aria-label="Previous product"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      )}

      <div className="absolute left-1/2 top-4 z-20 -translate-x-1/2">
        <Link
          href="/"
          className="rounded-full border border-gold/30 bg-black/40 px-4 py-1.5 text-xs font-semibold text-gold backdrop-blur-md"
        >
          Aadi Panchadhatu
        </Link>
      </div>
    </div>
  );
}
