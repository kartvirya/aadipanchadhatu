"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Compass, Heart, User } from "lucide-react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/store";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/shop-with-sidebar", label: "Shop", icon: ShoppingBag },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/my-account", label: "Account", icon: User, auth: true },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const cartCount = useAppSelector((state) => state.cartReducer.items.length);

  if (pathname.startsWith("/admin") || pathname.startsWith("/discover")) {
    return null;
  }

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-9999 md:hidden border-t border-surface-border bg-ink/95 backdrop-blur-lg pb-[env(safe-area-inset-bottom)]"
      aria-label="Mobile navigation"
    >
      <div className="flex items-stretch justify-around px-1 pt-1">
        {navItems.map(({ href, label, icon: Icon, auth }) => {
          const resolvedHref =
            auth && !session?.user ? "/signin" : href;
          const isActive =
            href === "/"
              ? pathname === "/"
              : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={resolvedHref}
              className={`relative flex flex-1 flex-col items-center gap-0.5 py-2 px-1 transition-colors duration-200 ${
                isActive ? "text-gold" : "text-cream-muted hover:text-cream"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${isActive ? "stroke-[2.5px]" : "stroke-[1.75px]"}`}
                aria-hidden
              />
              <span className="text-[10px] font-medium leading-none">{label}</span>
              {href === "/shop-with-sidebar" && cartCount > 0 && (
                <span className="absolute top-1 right-[calc(50%-18px)] flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-ink">
                  {cartCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
