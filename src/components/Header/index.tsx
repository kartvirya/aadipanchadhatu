"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import CustomSelect from "./CustomSelect";
import { menuData } from "./menuData";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { useSelector } from "react-redux";
import { selectTotalPrice } from "@/redux/features/cart-slice";
import { useCartModalContext } from "@/app/context/CartSidebarModalContext";
import { syncCartFromServer } from "@/lib/cart/sync-client";
import { Search } from "lucide-react";
import { SITE_NAME } from "@/lib/site-metadata";

interface Category {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  _count: { products: number };
}

const Header = () => {
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const { openCartModal } = useCartModalContext();
  const product = useAppSelector((state) => state.cartReducer.items);
  const totalPrice = useSelector(selectTotalPrice);
  const [searchQuery, setSearchQuery] = useState("");
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [stickyMenu, setStickyMenu] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState("0");
  const router = useRouter();

  const handleStickyMenu = () => {
    setStickyMenu(window.scrollY >= 80);
  };

  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);
      setCategoriesError(null);
      const response = await fetch("/api/v1/categories");
      if (response.ok) {
        const data = await response.json();
        if (data.success) setCategories(data.data || []);
        else setCategoriesError(data.message || "Failed to load categories");
      } else {
        setCategoriesError(`HTTP ${response.status}: Failed to load categories`);
      }
    } catch {
      setCategoriesError("Network error: Unable to load categories");
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleStickyMenu);
    fetchCategories();
    syncCartFromServer(dispatch);
    return () => window.removeEventListener("scroll", handleStickyMenu);
  }, [dispatch]);

  const options = React.useMemo(() => {
    if (categoriesError) return [{ label: "Categories Unavailable", value: "0" }];
    if (categoriesLoading) return [{ label: "All Categories", value: "0" }];
    return [
      { label: "All Categories", value: "0" },
      ...categories.map((c) => ({ label: `${c.name} (${c._count.products})`, value: c.id })),
    ];
  }, [categories, categoriesLoading, categoriesError]);

  const handleSearch = () => {
    const query = searchQuery.trim();
    const params = new URLSearchParams();

    if (query) params.set("search", query);
    if (selectedCategoryId !== "0") params.set("category", selectedCategoryId);

    const url = params.toString()
      ? `/shop-with-sidebar?${params.toString()}`
      : "/shop-with-sidebar";
    router.push(url);
  };

  return (
    <header
      className={`fixed left-0 top-0 w-full z-9999 bg-white transition-all duration-300 ${
        stickyMenu ? "shadow py-2" : "py-3"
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
              src="/logo.png"
              alt={SITE_NAME}
              width={220}
              height={55}
              className="h-9 sm:h-10 w-auto max-w-[min(200px,42vw)] object-contain object-left"
              priority
            />
          </Link>

          {/* Nav links - desktop */}
          <nav className="hidden md:flex items-center gap-6">
            {menuData.map((item) => (
              <Link
                key={item.id}
                href={item.path}
                className="text-sm font-medium text-dark hover:text-blue transition-colors"
              >
                {item.title}
              </Link>
            ))}
          </nav>

          {/* Search - compact */}
          <div className="hidden sm:flex flex-1 max-w-[520px] min-w-0">
            <div className="flex items-center w-full border border-gray-3 rounded-md overflow-hidden bg-gray-1">
              <CustomSelect
                options={options}
                disabled={categoriesLoading || !!categoriesError}
                onSelect={(option) => setSelectedCategoryId(option.value)}
              />
              <span className="w-px h-5 bg-gray-4" />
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
                placeholder="Search..."
                className="flex-1 min-w-0 py-2 px-3 text-sm bg-transparent outline-none"
              />
              <button
                type="button"
                aria-label="Search"
                className="p-2 text-dark hover:text-blue transition-colors flex items-center justify-center"
                onClick={handleSearch}
              >
                <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden />
              </button>
            </div>
          </div>

          {/* Account + Cart + mobile menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href={session?.user ? "/my-account" : "/signin"}
              className="flex items-center gap-2 text-dark hover:text-blue transition-colors"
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
              className="flex items-center gap-2 text-dark hover:text-blue transition-colors relative"
              title="Cart"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" />
              </svg>
              <span className="hidden sm:inline text-sm font-medium">
                Rs {Number(totalPrice || 0).toFixed(2)}
              </span>
              {product.length > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-medium text-white bg-blue rounded-full">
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
          <div className="flex items-center w-full border border-gray-3 rounded-md overflow-hidden bg-gray-1">
            <CustomSelect
              options={options}
              disabled={categoriesLoading || !!categoriesError}
              onSelect={(option) => setSelectedCategoryId(option.value)}
            />
            <span className="w-px h-5 bg-gray-4 shrink-0" />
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
              placeholder="Search..."
              className="flex-1 min-w-0 py-2 px-3 text-sm bg-transparent outline-none"
            />
            <button
              type="button"
              aria-label="Search"
              className="p-2 text-dark hover:text-blue transition-colors shrink-0 flex items-center justify-center"
              onClick={handleSearch}
            >
              <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden />
            </button>
          </div>
        </div>

        {/* Mobile nav dropdown */}
        {navigationOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-gray-3">
            <nav className="flex flex-col gap-2">
              {menuData.map((item) => (
                <Link
                  key={item.id}
                  href={item.path}
                  className="py-2 text-sm font-medium text-dark hover:text-blue"
                  onClick={() => setNavigationOpen(false)}
                >
                  {item.title}
                </Link>
              ))}
              <Link
                href={session?.user ? "/my-account" : "/signin"}
                className="py-2 text-sm font-medium text-dark hover:text-blue"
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
