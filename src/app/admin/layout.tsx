"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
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

  // Middleware already sends unauthenticated users to /signin. Do not
  // router.replace to signin here — useSession can lag the JWT and caused
  // spurious /signin?callbackUrl=… (and long URLs). Only handle wrong role.
  useEffect(() => {
    if (status !== "authenticated" || !session) return;

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      router.replace("/");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (
    status !== "authenticated" ||
    !session ||
    (session.user.role !== "admin" && session.user.role !== "staff")
  ) {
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
