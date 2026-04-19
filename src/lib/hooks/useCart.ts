"use client";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";

export interface CartItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  title: string;
  imageUrl?: string;
  product: {
    id: string;
    title: string;
    sku: string;
    price: number;
    discountedPrice: number | null;
    stockQuantity: number;
  };
}

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/v1/cart", { credentials: "include" });
      const data = await response.json();

      if (data.success) {
        setCart(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const addToCart = async (productId: string, quantity: number) => {
    try {
      const response = await fetch("/api/v1/cart/add", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });

      const data = await response.json();
      if (data.success) {
        setCart(data.data);
        toast.success("Added to cart");
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to add to cart:", error);
      return false;
    }
  };

  const updateCartItem = async (productId: string, quantity: number) => {
    try {
      const response = await fetch("/api/v1/cart/update", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });

      const data = await response.json();
      if (data.success) {
        setCart(data.data);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to update cart:", error);
      return false;
    }
  };

  const removeFromCart = async (productId: string) => {
    try {
      const response = await fetch(`/api/v1/cart/remove/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();
      if (data.success) {
        setCart(data.data);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to remove from cart:", error);
      return false;
    }
  };

  const totalPrice = cart.reduce((sum, item) => sum + item.totalPrice, 0);

  return {
    cart,
    loading,
    addToCart,
    updateCartItem,
    removeFromCart,
    refreshCart: fetchCart,
    totalPrice,
  };
}
