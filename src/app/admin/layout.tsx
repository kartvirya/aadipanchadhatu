"use client";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import "@/app/admin/globals.css";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      const returnTo =
        typeof window !== "undefined"
          ? `${window.location.origin}${pathname || "/admin"}`
          : pathname || "/admin";
      router.push(
        `/signin?callbackUrl=${encodeURIComponent(returnTo)}`
      );
      return;
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      router.push("/");
    }
  }, [session, status, router, pathname]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!session || (session.user.role !== "admin" && session.user.role !== "staff")) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminHeader />
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
