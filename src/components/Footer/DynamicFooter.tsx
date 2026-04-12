"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Facebook,
  Github,
  Instagram,
  Linkedin,
  MapPin,
  Phone,
  Share2,
  Twitter,
  Youtube,
} from "lucide-react";
import DynamicNewsletter from "@/components/Common/DynamicNewsletter";
import { ESEWA_LOGO_SRC } from "@/lib/branding";

interface SiteSettings {
  [key: string]: string;
}

interface ContentBlock {
  id: string;
  identifier: string;
  title: string;
  content: string;
  contentType: string;
  isActive: boolean;
}

const iconClass = "h-5 w-5 shrink-0";

function SocialIcon({
  iconType,
  social,
}: {
  iconType: string;
  social?: { name?: string; url?: string };
}) {
  const normalizedIcon = String(iconType || "").trim().toLowerCase();
  const url = String(social?.url || "").toLowerCase();
  const name = String(social?.name || "").toLowerCase();

  if (
    normalizedIcon === "facebook" ||
    url.includes("facebook.com") ||
    name.includes("facebook")
  ) {
    return <Facebook className={iconClass} strokeWidth={1.75} aria-hidden />;
  }
  if (
    ["instagram", "instagram-icon", "insta"].includes(normalizedIcon) ||
    url.includes("instagram.com") ||
    name.includes("instagram")
  ) {
    return <Instagram className={iconClass} strokeWidth={1.75} aria-hidden />;
  }
  if (
    normalizedIcon === "youtube" ||
    url.includes("youtube.com") ||
    url.includes("youtu.be") ||
    name.includes("youtube")
  ) {
    return <Youtube className={iconClass} strokeWidth={1.75} aria-hidden />;
  }
  if (normalizedIcon === "linkedin" || url.includes("linkedin.com") || name.includes("linkedin")) {
    return <Linkedin className={iconClass} strokeWidth={1.75} aria-hidden />;
  }
  if (
    normalizedIcon === "twitter" ||
    url.includes("twitter.com") ||
    url.includes("x.com") ||
    name.includes("twitter")
  ) {
    return <Twitter className={iconClass} strokeWidth={1.75} aria-hidden />;
  }
  if (normalizedIcon === "github" || url.includes("github.com") || name.includes("github")) {
    return <Github className={iconClass} strokeWidth={1.75} aria-hidden />;
  }
  return <Share2 className={iconClass} strokeWidth={1.75} aria-hidden />;
}

const Footer = () => {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const year = new Date().getFullYear();

  useEffect(() => {
    const fetchFooterData = async () => {
      try {
        setLoading(true);

        const settingsResponse = await fetch("/api/v1/cms/settings?category=contact,social,general");
        const settingsData = await settingsResponse.json();

        const contentResponse = await fetch("/api/v1/cms/content-blocks?position=footer");
        const contentData = await contentResponse.json();

        if (settingsData.success) {
          const settingsMap = settingsData.data.settings.reduce((acc: SiteSettings, setting: any) => {
            acc[setting.key] = setting.value;
            return acc;
          }, {});
          setSettings(settingsMap);
        }

        if (contentData.success) {
          setContentBlocks(contentData.data.contentBlocks || []);
        }
      } catch (error) {
        console.error("Error fetching footer data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFooterData();
  }, []);

  const getSetting = (key: string, defaultValue: string = "") => {
    return settings[key] || defaultValue;
  };

  const getContentBlock = (identifier: string): ContentBlock | null => {
    return contentBlocks.find((block) => block.identifier === identifier && block.isActive) || null;
  };

  const parseJsonSafely = (jsonString: string, defaultValue: any = []) => {
    try {
      return JSON.parse(jsonString);
    } catch {
      return defaultValue;
    }
  };

  const normalizeInternalLink = (url: string) => {
    const normalized = (url || "").trim();
    if (!normalized) return "/";
    if (/^https?:\/\//i.test(normalized)) {
      try {
        const parsed = new URL(normalized);
        const path = `${parsed.pathname}${parsed.search || ""}${parsed.hash || ""}`;
        return path || "/";
      } catch {
        return normalized;
      }
    }
    const withSlash = normalized.startsWith("/") ? normalized : `/${normalized}`;
    const clean = withSlash.endsWith("/") && withSlash !== "/" ? withSlash.slice(0, -1) : withSlash;
    const map: Record<string, string> = {
      "/account": "/my-account",
      "/myaccount": "/my-account",
      "/my-account-page": "/my-account",
      "/shop": "/shop-with-sidebar",
      "/shop-page": "/shop-with-sidebar",
      "/shop-without-sidebar": "/shop-with-sidebar",
      "/privacy": "/privacy-policy",
      "/privacy-policy": "/privacy-policy",
      "/privacy-policy-page": "/privacy-policy",
      "/refund": "/refund-policy",
      "/refund-policy": "/refund-policy",
      "/refund-policy-page": "/refund-policy",
      "/terms": "/terms-of-use",
      "/terms-of-use": "/terms-of-use",
      "/terms-of-us": "/terms-of-use",
      "/terms-and-conditions": "/terms-of-use",
      "/terms-of-service": "/terms-of-use",
      "/about-us": "/about",
      "/about-page": "/about",
      "/login": "/signin",
      "/register": "/signin",
      "/blog": "/blogs/blog-grid",
      "/blogs": "/blogs/blog-grid",
    };
    return map[clean] || clean;
  };

  const socialLinksBlock = getContentBlock("footer-social-links");
  const socialLinks = socialLinksBlock
    ? parseJsonSafely(socialLinksBlock.content, [])
    : [
        { name: "Facebook", url: "https://www.facebook.com/", icon: "facebook" },
        { name: "Instagram", url: "https://www.instagram.com/", icon: "instagram" },
      ];

  const accountMenuBlock = getContentBlock("footer-account-menu");
  const accountMenu = accountMenuBlock
    ? parseJsonSafely(accountMenuBlock.content, [])
    : [
        { name: "My Account", url: "/my-account" },
        { name: "Login / Register", url: "/signin" },
        { name: "Cart", url: "/cart" },
        { name: "Wishlist", url: "/wishlist" },
        { name: "Shop", url: "/shop-with-sidebar" },
      ];

  const quickLinksBlock = getContentBlock("footer-quick-links");
  const quickLinks = quickLinksBlock
    ? parseJsonSafely(quickLinksBlock.content, [])
    : [
        { name: "About Us", url: "/about" },
        { name: "Privacy Policy", url: "/privacy-policy" },
        { name: "Refund Policy", url: "/refund-policy" },
        { name: "Terms of Use", url: "/terms-of-use" },
        { name: "Blog", url: "/blogs/blog-grid" },
        { name: "FAQ's", url: "/faq" },
        { name: "Contact", url: "/contact" },
      ];

  const paymentMethodsBlock = getContentBlock("footer-payment-methods");
  const cmsPaymentMethods = paymentMethodsBlock ? parseJsonSafely(paymentMethodsBlock.content, []) : [];
  const esewaFromCms = Array.isArray(cmsPaymentMethods)
    ? cmsPaymentMethods.find((method: any) => {
        const n = String(method?.name || "").toLowerCase();
        const image = String(method?.image || "").toLowerCase();
        return n.includes("esewa") || image.includes("esewa");
      })
    : null;
  const paymentMethods = [
    esewaFromCms || {
      name: "eSewa",
      image: ESEWA_LOGO_SRC,
      width: 140,
      height: 44,
    },
  ];

  const linkClass =
    "text-[15px] leading-relaxed text-dark/80 hover:text-blue transition-colors duration-200 inline-block";

  if (loading) {
    return (
      <footer className="border-t border-gray-3 bg-gray-1">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0 py-14 xl:py-18">
          <div className="animate-pulse grid grid-cols-1 gap-10 md:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-4">
                <div className="h-4 w-28 rounded bg-gray-2" />
                <div className="h-3 w-full max-w-[220px] rounded bg-gray-2" />
                <div className="h-3 w-full max-w-[180px] rounded bg-gray-2" />
                <div className="h-3 w-24 rounded bg-gray-2" />
              </div>
            ))}
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-gray-3 bg-gray-1">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0 py-14 xl:py-18">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 xl:grid-cols-12 xl:gap-x-10 xl:gap-y-0">
          <div className="md:col-span-2 xl:col-span-4 xl:pr-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-dark mb-5">
              {getSetting("contact_section_title", "Help & Support")}
            </h2>

            <ul className="flex flex-col gap-4">
              {getSetting("company_address") && (
                <li className="flex gap-3.5 text-[15px] leading-relaxed text-dark/80">
                  <MapPin className="h-5 w-5 shrink-0 text-blue mt-0.5" strokeWidth={1.75} aria-hidden />
                  <span
                    dangerouslySetInnerHTML={{
                      __html: getSetting("company_address", "Address not set").replace(/\\n/g, "<br />"),
                    }}
                  />
                </li>
              )}

              {(getSetting("company_phone") || getSetting("company_phone_2")) && (
                <li>
                  <a
                    href={`tel:${getSetting("company_phone")}`}
                    className="flex items-start gap-3.5 text-[15px] leading-relaxed text-dark/80 hover:text-blue transition-colors"
                  >
                    <Phone className="h-5 w-5 shrink-0 text-blue mt-0.5" strokeWidth={1.75} aria-hidden />
                    <span>
                      {getSetting("company_phone")}
                      {getSetting("company_phone_2") && (
                        <>
                          <br />
                          {getSetting("company_phone_2")}
                        </>
                      )}
                    </span>
                  </a>
                </li>
              )}
            </ul>

            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 mt-8">
                {socialLinks.map((social: any, index: number) => (
                  <a
                    key={index}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.name || "Social"} (opens in new tab)`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-3 bg-white text-dark/70 shadow-1 transition-all duration-200 hover:border-blue hover:bg-blue/5 hover:text-blue"
                  >
                    <SocialIcon iconType={social.icon} social={social} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="xl:col-span-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-dark mb-5">
              {getSetting("account_menu_title", "Account")}
            </h2>
            <ul className="flex flex-col gap-3">
              {accountMenu.map((item: any, index: number) => (
                <li key={index}>
                  <Link className={linkClass} href={normalizeInternalLink(item.url)}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="xl:col-span-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-dark mb-5">
              {getSetting("quick_links_title", "Quick links")}
            </h2>
            <ul className="flex flex-col gap-3">
              {quickLinks.map((item: any, index: number) => (
                <li key={index}>
                  <Link className={linkClass} href={normalizeInternalLink(item.url)}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 xl:col-span-4 xl:pl-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-dark mb-5">
              Newsletter
            </h2>
            <DynamicNewsletter variant="footer" />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-3 bg-white/90 backdrop-blur-sm">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0 py-5 xl:py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-dark/90 order-2 sm:order-1">
              &copy; {year}. {getSetting("copyright_text", "All rights reserved")}.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 order-1 sm:order-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-dark-4">
                {getSetting("payment_methods_title", "We accept")}
              </p>
              <div className="flex flex-wrap items-center gap-5">
                {paymentMethods.map((method: any, index: number) => (
                  <span
                    key={index}
                    className="opacity-90 transition-opacity hover:opacity-100"
                    aria-label={`Payment: ${String(method.name || "").toLowerCase()}`}
                  >
                    <Image
                      src={method.image}
                      alt={String(method.name || "payment").toLowerCase()}
                      width={Number(method.width) || 140}
                      height={Number(method.height) || 44}
                      className={
                        String(method.image || "").includes("esewa")
                          ? "h-9 w-auto max-w-[160px] object-contain object-left"
                          : "object-contain"
                      }
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
