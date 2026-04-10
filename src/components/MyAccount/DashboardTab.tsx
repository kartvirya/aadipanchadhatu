"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface Profile {
  fullName: string | null;
  email: string;
  _count?: { orders: number; addresses: number; wishlistItems: number };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: string | number;
  createdAt: string;
}

export default function DashboardTab() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) {
      setLoading(false);
      return;
    }
    Promise.all([
      fetch("/api/v1/user/profile").then((r) => r.json()),
      fetch("/api/v1/user/orders?limit=5").then((r) => r.json()),
    ])
      .then(([profileRes, ordersRes]) => {
        if (profileRes.success && profileRes.data) setProfile(profileRes.data);
        if (ordersRes.success && ordersRes.data) {
          const orders = ordersRes.data.data ?? ordersRes.data.orders ?? ordersRes.data;
          setRecentOrders(Array.isArray(orders) ? orders : []);
        } else {
          setRecentOrders([]);
        }
      })
      .catch(() => {
        setRecentOrders([]);
      })
      .finally(() => setLoading(false));
  }, [session?.user?.id]);

  if (loading) return <p className="text-dark-2">Loading...</p>;

  const displayName = profile?.fullName || session?.user?.name || "User";

  return (
    <div className="space-y-6">
      <p className="text-dark">
        Hello <strong>{displayName}</strong>
      </p>

      <p className="text-custom-sm text-dark-2">
        From your account dashboard you can view your recent orders, manage your
        shipping and billing addresses, and edit your password and account details.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/my-account?tab=orders"
          className="block p-4 rounded-lg border border-gray-3 bg-gray-1 hover:border-blue transition-colors"
        >
          <p className="text-2xl font-bold text-dark">{profile?._count?.orders ?? 0}</p>
          <p className="text-custom-sm text-dark-2">Orders</p>
        </Link>
        <Link
          href="/wishlist"
          className="block p-4 rounded-lg border border-gray-3 bg-gray-1 hover:border-blue transition-colors"
        >
          <p className="text-2xl font-bold text-dark">{profile?._count?.wishlistItems ?? 0}</p>
          <p className="text-custom-sm text-dark-2">Wishlist Items</p>
        </Link>
        <div className="block p-4 rounded-lg border border-gray-3 bg-gray-1">
          <p className="text-2xl font-bold text-dark">{profile?._count?.addresses ?? 0}</p>
          <p className="text-custom-sm text-dark-2">Addresses</p>
        </div>
      </div>

      <div>
        <h3 className="font-medium text-lg text-dark mb-3">Recent Orders</h3>
        {recentOrders.length === 0 ? (
          <p className="text-dark-2 text-sm">You have not placed any orders yet.</p>
        ) : (
          <div className="border border-gray-3 rounded-lg overflow-hidden">
            {recentOrders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between py-3 px-4 border-b border-gray-3 last:border-0"
              >
                <div>
                  <p className="font-medium text-dark">#{order.orderNumber}</p>
                  <p className="text-custom-sm text-dark-2">
                    {new Date(order.createdAt).toLocaleDateString()} • {order.status}
                  </p>
                </div>
                <p className="font-medium text-dark">
                  Rs {typeof order.totalAmount === "string" ? Number(order.totalAmount).toFixed(2) : Number(order.totalAmount).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
