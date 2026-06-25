"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { menuData } from "./menuData";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { useSelector } from "react-redux";
import { selectTotalPrice } from "@/redux/features/cart-slice";
import { useCartModalContext } from "@/app/context/CartSidebarModalContext";
import { syncCartFromServer } from "@/lib/cart/sync-client";
import { Search } from "lucide-react";
import { SITE_NAME } from "@/lib/site-metadata";
import ThemeToggle from "@/components/Common/ThemeToggle";

const Header = () => {
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const { openCartModal } = useCartModalContext();
  const product = useAppSelector((state) => state.cartReducer.items);
  const totalPrice = useSelector(selectTotalPrice);
  const [searchQuery, setSearchQuery] = useState("");
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [mobileCategoryOpen, setMobileCategoryOpen] = useState(false);
  const [stickyMenu, setStickyMenu] = useState(false);
  const [navCategories, setNavCategories] = useState<
    Array<{ id: string; name: string; slug: string }>
  >([]);
  const router = useRouter();

  const handleStickyMenu = () => {
    setStickyMenu(window.scrollY >= 80);
  };

  useEffect(() => {
    window.addEventListener("scroll", handleStickyMenu);
    syncCartFromServer(dispatch);
    return () => window.removeEventListener("scroll", handleStickyMenu);
  }, [dispatch]);

  useEffect(() => {
    const loadNavCategories = async () => {
      try {
        const res = await fetch("/api/v1/categories");
        const data = await res.json();
        if (data.success) {
          const rows = data.data?.data || data.data || [];
          if (Array.isArray(rows)) {
            setNavCategories(
              rows
                .filter((c: { slug?: string; name?: string }) => c?.slug && c?.name)
                .map((c: { id: string; name: string; slug: string }) => ({
                  id: c.id,
                  name: c.name,
                  slug: c.slug,
                }))
            );
          }
        }
      } catch (e) {
        console.error("Failed to load categories", e);
      }
    };
    loadNavCategories();
  }, []);

  const handleSearch = () => {
    const query = searchQuery.trim();
    const params = new URLSearchParams();
    if (query) params.set("search", query);

    const url = params.toString()
      ? `/shop-with-sidebar?${params.toString()}`
      : "/shop-with-sidebar";
    router.push(url);
  };

  return (
    <header
      className={`fixed left-0 top-0 w-full z-9999 bg-ink/90 backdrop-blur-md border-b border-surface-border/60 transition-all duration-300 ${
        stickyMenu ? "shadow-gold py-2" : "py-3"
      }`}
    >
      <div className="max-w-[1170px] mx-auto px-4 sm:px-6 xl:px-0">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex-shrink-0 flex items-center"
            aria-label={`${SITE_NAME} — home`}
          >
            <Image
              src="/aadi-logo.svg"
              alt={SITE_NAME}
              width={240}
              height={48}
              className="h-9 sm:h-11 w-auto max-w-[min(240px,52vw)] object-contain object-left"
              priority
            />
          </Link>

          {/* Nav links - desktop */}
          <nav className="hidden md:flex items-center gap-6">
            {menuData.map((item) =>
              item.title === "Categories" ? (
                <div key={item.id} className="relative group">
                  <Link
                    href={item.path}
                    className="text-sm font-medium text-cream hover:text-gold transition-colors inline-flex items-center gap-1"
                  >
                    {item.title}
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="text-cream group-hover:text-gold"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M2.95363 5.67461C3.13334 5.46495 3.44899 5.44067 3.65866 5.62038L7.99993 9.34147L12.3412 5.62038C12.5509 5.44067 12.8665 5.46495 13.0462 5.67461C13.2259 5.88428 13.2017 6.19993 12.992 6.37964L8.32532 10.3796C8.13808 10.5401 7.86178 10.5401 7.67453 10.3796L3.00787 6.37964C2.7982 6.19993 2.77392 5.88428 2.95363 5.67461Z"
                        fill="currentColor"
                      />
                    </svg>
                  </Link>
                  {navCategories.length > 0 ? (
                    <div className="invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-150 absolute left-0 top-full mt-2 w-64 rounded-md border border-gray-3 bg-white shadow-1 z-50">
                      <div className="px-3 py-2 text-xs font-semibold text-dark-4 border-b border-gray-2">
                        Categories
                      </div>
                      <ul className="py-1 max-h-80 overflow-y-auto overscroll-contain">
                        {navCategories.map((category) => (
                          <li key={category.id}>
                            <Link
                              href={`/shop-with-sidebar?category=${encodeURIComponent(category.slug)}`}
                              className="block px-3 py-2 text-sm text-dark hover:text-blue hover:bg-gray-1"
                            >
                              {category.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : (
                <Link
                  key={item.id}
                  href={item.path}
                  className="text-sm font-medium text-cream-muted hover:text-gold transition-colors"
                >
                  {item.title}
                </Link>
              )
            )}
          </nav>

          {/* Search - compact */}
          <div className="hidden sm:flex flex-1 max-w-[520px] min-w-0">
            <div className="flex items-center w-full border border-surface-border rounded-lg overflow-hidden bg-surface-elevated/80 focus-within:border-gold/40 focus-within:shadow-gold transition-all">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearch();
                  }
                }}
                placeholder="Search ornaments, rings, bangles..."
                className="flex-1 min-w-0 py-2 px-3 text-sm bg-transparent text-cream placeholder:text-cream-muted/60 outline-none"
              />
              <button
                type="button"
                aria-label="Search"
                className="p-2 text-cream-muted hover:text-gold transition-colors flex items-center justify-center"
                onClick={handleSearch}
              >
                <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden />
              </button>
            </div>
          </div>

          {/* Account + Cart + mobile menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle />
            <Link
              href={session?.user ? "/my-account" : "/signin"}
              className="flex items-center gap-2 text-cream-muted hover:text-gold transition-colors"
              title={session?.user ? "My Account" : "Sign In"}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path
                  fillRule="evenodd"
                  d="M12 2a4 4 0 100 8 4 4 0 000-8zm-2 10a4 4 0 00-4 4v2a1 1 0 001 1h10a1 1 0 001-1v-2a4 4 0 00-4-4h-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="hidden lg:inline text-sm font-medium">
                {session?.user ? "Account" : "Sign In"}
              </span>
            </Link>

            <button
              type="button"
              onClick={openCartModal}
              className="flex items-center gap-2 text-cream-muted hover:text-gold transition-colors relative"
              title="Cart"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" />
              </svg>
              <span className="hidden sm:inline text-sm font-medium">
                Rs {Number(totalPrice || 0).toFixed(2)}
              </span>
              {product.length > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-medium text-ink bg-gold rounded-full">
                  {product.length}
                </span>
              )}
            </button>

            <button
              aria-label="Menu"
              className="md:hidden p-2 -mr-2"
              onClick={() => setNavigationOpen(!navigationOpen)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                {navigationOpen ? (
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                ) : (
                  <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <div className="sm:hidden mt-3">
          <div className="flex items-center w-full border border-surface-border rounded-lg overflow-hidden bg-surface-elevated/80">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearch();
                }
              }}
              placeholder="Search ornaments..."
              className="flex-1 min-w-0 py-2 px-3 text-sm bg-transparent text-cream placeholder:text-cream-muted/60 outline-none"
            />
            <button
              type="button"
              aria-label="Search"
              className="p-2 text-cream-muted hover:text-gold transition-colors shrink-0 flex items-center justify-center"
              onClick={handleSearch}
            >
              <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden />
            </button>
          </div>
        </div>

        {/* Mobile nav dropdown */}
        {navigationOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-surface-border">
            <nav className="flex flex-col gap-2">
              {menuData.map((item) =>
                item.title === "Categories" ? (
                  <div key={item.id}>
                    <button
                      type="button"
                      className="w-full py-2 text-left text-sm font-medium text-cream hover:text-gold flex items-center justify-between"
                      onClick={() => setMobileCategoryOpen((v) => !v)}
                    >
                      <span>{item.title}</span>
                      <span className="text-xs">{mobileCategoryOpen ? "−" : "+"}</span>
                    </button>
                    {mobileCategoryOpen && navCategories.length > 0 ? (
                      <div className="pl-3 pb-2">
                        <div className="text-xs text-dark-4 mb-1">Categories</div>
                        <div className="flex flex-col gap-1 max-h-64 overflow-y-auto overscroll-contain">
                          {navCategories.map((category) => (
                            <Link
                              key={category.id}
                              href={`/shop-with-sidebar?category=${encodeURIComponent(category.slug)}`}
                              className="text-sm text-cream-muted hover:text-gold py-1"
                              onClick={() => setNavigationOpen(false)}
                            >
                              {category.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <Link
                    key={item.id}
                    href={item.path}
                    className="py-2 text-sm font-medium text-cream-muted hover:text-gold"
                    onClick={() => setNavigationOpen(false)}
                  >
                    {item.title}
                  </Link>
                )
              )}
              <Link
                href={session?.user ? "/my-account" : "/signin"}
                className="py-2 text-sm font-medium text-cream-muted hover:text-gold"
                onClick={() => setNavigationOpen(false)}
              >
                {session?.user ? "My Account" : "Sign In"}
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
