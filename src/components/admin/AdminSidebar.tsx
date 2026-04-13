"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Warehouse,
  FileText,
  Tag,
  Ticket,
  Percent,
  Users,
  Settings,
  Star,
  Upload,
  Images,
  Mails,
} from "lucide-react";
import { cn } from "@/lib/utils";

const menuGroups = [
  {
    title: "Overview",
    items: [{ href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/products/import", label: "Import CSV", icon: Upload },
      { href: "/admin/categories", label: "Categories", icon: Tag },
      { href: "/admin/brands", label: "Brands", icon: Tag },
      { href: "/admin/media", label: "Media library", icon: Images },
      { href: "/admin/inventory", label: "Inventory", icon: Warehouse },
      { href: "/admin/coupons", label: "Coupons", icon: Ticket },
      { href: "/admin/offers", label: "Festive offers", icon: Percent },
    ],
  },
  {
    title: "Sales",
    items: [{ href: "/admin/orders", label: "Orders", icon: ShoppingCart }],
  },
  {
    title: "Content & Community",
    items: [
      { href: "/admin/blogs", label: "Blogs", icon: FileText },
      { href: "/admin/blog-categories", label: "Blog Categories", icon: Tag },
      { href: "/admin/comments", label: "Comments", icon: FileText },
      { href: "/admin/feedback", label: "Feedback", icon: FileText },
      { href: "/admin/testimonials", label: "Testimonials", icon: Star },
      { href: "/admin/contacts", label: "Contacts", icon: FileText },
      { href: "/admin/newsletter-contacts", label: "Newsletter contacts", icon: Mails },
      { href: "/admin/cms", label: "CMS", icon: Settings },
    ],
  },
  {
    title: "Administration",
    items: [{ href: "/admin/users", label: "Users", icon: Users }],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-card border-r border-border min-h-screen sticky top-0">
      <div className="p-6 border-b border-border">
        <h2 className="text-xl font-bold text-foreground">SB Vision Admin</h2>
      </div>
      <nav className="mt-4 space-y-5">
        {menuGroups.map((group) => (
          <div key={group.title}>
            <p className="px-4 text-[11px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">
              {group.title}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-foreground transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium text-sm">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
