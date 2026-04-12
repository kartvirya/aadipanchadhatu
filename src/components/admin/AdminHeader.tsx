"use client";
import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LogOut, ExternalLink, User } from "lucide-react";
import { SITE_NAME } from "@/lib/site-metadata";

export default function AdminHeader() {
  const { data: session } = useSession();

  return (
    <header className="bg-card border-b border-border shadow-sm sticky top-0 z-10">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="shrink-0 rounded-md bg-black px-2 py-1" aria-label={`${SITE_NAME} — storefront`}>
            <Image
              src="/logo.png"
              alt=""
              width={160}
              height={40}
              className="h-8 w-auto max-w-[140px] object-contain"
            />
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="w-4 h-4" />
            <span className="text-sm">{session?.user?.email}</span>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm">
              <ExternalLink className="w-4 h-4 mr-2" />
              View Site
            </Button>
          </Link>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
