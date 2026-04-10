"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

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

const Footer = () => {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const year = new Date().getFullYear();

  useEffect(() => {
    const fetchFooterData = async () => {
      try {
        setLoading(true);
        
        // Fetch site settings
        const settingsResponse = await fetch('/api/v1/cms/settings?category=contact,social,general');
        const settingsData = await settingsResponse.json();
        
        // Fetch footer content blocks
        const contentResponse = await fetch('/api/v1/cms/content-blocks?position=footer');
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
        console.error('Error fetching footer data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFooterData();
  }, []);

  const getSetting = (key: string, defaultValue: string = '') => {
    return settings[key] || defaultValue;
  };

  const getContentBlock = (identifier: string): ContentBlock | null => {
    return contentBlocks.find(block => block.identifier === identifier && block.isActive) || null;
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
      "/login": "/signin",
      "/register": "/signin",
      "/blog": "/blogs/blog-grid",
      "/blogs": "/blogs/blog-grid",
    };
    return map[clean] || clean;
  };

  const socialLinksBlock = getContentBlock('footer-social-links');
  const socialLinks = socialLinksBlock ? parseJsonSafely(socialLinksBlock.content, []) : [
    { name: 'Facebook', url: 'https://www.facebook.com/', icon: 'facebook' },
    { name: 'Instagram', url: 'https://www.instagram.com/', icon: 'instagram' }
  ];

  const accountMenuBlock = getContentBlock('footer-account-menu');
  const accountMenu = accountMenuBlock ? parseJsonSafely(accountMenuBlock.content, []) : [
    { name: 'My Account', url: '/my-account' },
    { name: 'Login / Register', url: '/signin' },
    { name: 'Cart', url: '/cart' },
    { name: 'Wishlist', url: '/wishlist' },
    { name: 'Shop', url: '/shop-with-sidebar' }
  ];

  const quickLinksBlock = getContentBlock('footer-quick-links');
  const quickLinks = quickLinksBlock ? parseJsonSafely(quickLinksBlock.content, []) : [
    { name: 'Privacy Policy', url: '/privacy-policy' },
    { name: 'Refund Policy', url: '/refund-policy' },
    { name: 'Terms of Use', url: '/terms-of-use' },
    { name: 'Blog', url: '/blogs/blog-grid' },
    { name: "FAQ's", url: '/faq' },
    { name: 'Contact', url: '/contact' }
  ];

  const paymentMethodsBlock = getContentBlock('footer-payment-methods');
  const cmsPaymentMethods = paymentMethodsBlock ? parseJsonSafely(paymentMethodsBlock.content, []) : [];
  const esewaFromCms = Array.isArray(cmsPaymentMethods)
    ? cmsPaymentMethods.find((method: any) => {
        const name = String(method?.name || "").toLowerCase();
        const image = String(method?.image || "").toLowerCase();
        return name.includes("esewa") || image.includes("esewa");
      })
    : null;
  const paymentMethods = [
    esewaFromCms || {
      name: 'eSewa',
      image: '/images/payment/payment-esewa.svg',
      width: 72,
      height: 22,
    },
  ];

  if (loading) {
    return (
      <footer className="overflow-hidden">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
          <div className="animate-pulse">
            <div className="flex flex-wrap xl:flex-nowrap gap-10 xl:gap-19 xl:justify-between pt-17.5 xl:pt-22.5 pb-10 xl:pb-15">
              <div className="max-w-[330px] w-full">
                <div className="h-6 bg-gray-200 rounded mb-7.5"></div>
                <div className="space-y-3">
                  <div className="h-20 bg-gray-200 rounded"></div>
                  <div className="h-12 bg-gray-200 rounded"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  const renderSocialIcon = (iconType: string, social?: { name?: string; url?: string }) => {
    const normalizedIcon = String(iconType || "").trim().toLowerCase();
    const normalizedName = String(social?.name || "").trim().toLowerCase();
    const normalizedUrl = String(social?.url || "").trim().toLowerCase();
    const looksLikeInstagram =
      normalizedName.includes("instagram") || normalizedUrl.includes("instagram.com");
    switch (normalizedIcon) {
      case 'facebook':
        return (
          <svg className="fill-current" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8.99984 0.666504C7.48706 0.666504 6.09165 1.04648 4.81361 1.80644C3.53557 2.54019 2.51836 3.5491 1.76197 4.83317C1.03166 6.11724 0.666504 7.51923 0.666504 9.03915C0.666504 10.428 0.966452 11.7252 1.56635 12.9307C2.19233 14.1099 3.04 15.0926 4.10938 15.8788C5.17876 16.6649 6.37855 17.1497 7.70876 17.3332V11.4763H5.59608V9.03915H7.70876V7.19166C7.70876 6.16965 7.98262 5.37038 8.53035 4.79386C9.10417 4.21734 9.8736 3.92908 10.8386 3.92908C11.4646 3.92908 12.0906 3.98149 12.7166 4.08632V6.16965H11.6602C11.1908 6.16965 10.8386 6.30068 10.6039 6.56273C10.3952 6.79858 10.2909 7.09994 10.2909 7.46682V9.03915H12.6383L12.2471 11.4763H10.2909V17.3332C11.6472 17.1235 12.86 16.6256 13.9294 15.8395C14.9988 15.0533 15.8334 14.0706 16.4333 12.8913C17.0332 11.6859 17.3332 10.4018 17.3332 9.03915C17.3332 7.51923 16.955 6.11724 16.1986 4.83317C15.4683 3.5491 14.4641 2.54019 13.1861 1.80644C11.908 1.04648 10.5126 0.666504 8.99984 0.666504Z" fill="" />
          </svg>
        );
      case 'instagram':
      case 'instagram-icon':
      case 'insta':
        return (
          <svg className="fill-current" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g clipPath="url(#clip0_317_501)">
              <path d="M19.6562 6C19.625 5 19.4375 4.28125 19.2187 3.625C19 2.96875 18.6562 2.4375 18.125 1.90625C17.5937 1.375 17.0625 1.0625 16.4375 0.8125C15.8125 0.5625 15.125 0.40625 14.0625 0.375C12.9687 0.3125 12.6562 0.3125 10 0.3125C7.34375 0.3125 7.0625 0.3125 6 0.34375C4.9375 0.375 4.28125 0.5625 3.625 0.78125C2.96875 1 2.4375 1.375 1.90625 1.90625C1.375 2.4375 1.03125 2.96875 0.8125 3.625C0.5625 4.25 0.40625 4.9375 0.375 6C0.34375 7.0625 0.3125 7.34375 0.3125 10C0.3125 12.6562 0.3125 12.9375 0.34375 14C0.375 15.0625 0.5625 15.7188 0.78125 16.375C1 17.0312 1.34375 17.5625 1.875 18.0938C2.40625 18.625 2.96875 18.9688 3.59375 19.1875C4.21875 19.4062 4.90625 19.5938 5.96875 19.625C7.03125 19.6875 7.3125 19.6875 9.96875 19.6875C12.625 19.6875 12.9062 19.6875 13.9687 19.6562C15.0312 19.625 15.6875 19.4375 16.3437 19.2188C17 19 17.5312 18.6562 18.0625 18.125C18.5937 17.5938 18.9375 17.0312 19.1562 16.4062C19.375 15.7812 19.5625 15.0938 19.5937 14.0312C19.625 13.0312 19.625 12.7188 19.625 10.0625C19.625 7.40625 19.6875 7.0625 19.6562 6Z" fill="" />
            </g>
          </svg>
        );
      default:
        if (looksLikeInstagram) {
          return renderSocialIcon("instagram");
        }
        return null;
    }
  };

  return (
    <footer className="overflow-hidden">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-wrap xl:flex-nowrap gap-10 xl:gap-19 xl:justify-between pt-17.5 xl:pt-22.5 pb-10 xl:pb-15">
          <div className="max-w-[330px] w-full">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark">
              {getSetting('contact_section_title', 'Help & Support')}
            </h2>

            <ul className="flex flex-col gap-3">
              {getSetting('company_address') && (
                <li className="flex gap-4.5">
                  <span className="flex-shrink-0">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" clipRule="evenodd" d="M4.25 8.51464C4.25 4.45264 7.77146 1.25 12 1.25C16.2285 1.25 19.75 4.45264 19.75 8.51464C19.75 12.3258 17.3871 16.8 13.5748 18.4292C12.574 18.8569 11.426 18.8569 10.4252 18.4292C6.61289 16.8 4.25 12.3258 4.25 8.51464ZM12 2.75C8.49655 2.75 5.75 5.38076 5.75 8.51464C5.75 11.843 7.85543 15.6998 11.0147 17.0499C11.639 17.3167 12.361 17.3167 12.9853 17.0499C16.1446 15.6998 18.25 11.843 18.25 8.51464C18.25 5.38076 15.5034 2.75 12 2.75Z" fill="#3C50E0"/>
                    </svg>
                  </span>
                  <span dangerouslySetInnerHTML={{ __html: getSetting('company_address', 'Address not set').replace(/\\n/g, '<br />') }} />
                </li>
              )}

              {(getSetting('company_phone') || getSetting('company_phone_2')) && (
                <li>
                  <a 
                    href={`tel:${getSetting('company_phone')}`} 
                    className="flex items-center gap-4.5"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" clipRule="evenodd" d="M4.7177 3.0919C5.94388 1.80096 7.9721 2.04283 8.98569 3.47641L10.2467 5.25989C11.0574 6.40656 10.9889 8.00073 10.0214 9.0194L9.7765 9.27719C9.77582 9.27897 9.7751 9.2809 9.77436 9.28299C9.76142 9.31935 9.7287 9.43513 9.7609 9.65489C9.82765 10.1104 10.1793 11.0361 11.607 12.5392C13.0391 14.0469 13.9078 14.4023 14.3103 14.4677C14.484 14.4959 14.5748 14.4714 14.6038 14.4612L15.0124 14.031C15.8862 13.111 17.2485 12.9298 18.347 13.5621L20.2575 14.6617C21.8904 15.6016 22.2705 17.9008 20.9655 19.2747L19.545 20.7703C19.1016 21.2371 18.497 21.6355 17.75 21.7092C15.9261 21.8893 11.701 21.6548 7.27161 16.9915C3.13844 12.64 2.35326 8.85513 2.25401 7.00591L2.92011 6.97016L2.25401 7.00591C2.20497 6.09224 2.61224 5.30855 3.1481 4.7444L4.7177 3.0919Z" fill="#3C50E0"/>
                    </svg>
                    <span>
                      {getSetting('company_phone')}
                      {getSetting('company_phone_2') && (
                        <>
                          <br />
                          {getSetting('company_phone_2')}
                        </>
                      )}
                    </span>
                  </a>
                </li>
              )}
            </ul>

            <div className="flex items-center gap-4 mt-7.5">
              {socialLinks.map((social: any, index: number) => (
                <a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.name} Social Link`}
                  className="flex ease-out duration-200 hover:text-blue"
                >
                  {renderSocialIcon(social.icon, social)}
                </a>
              ))}
            </div>
          </div>

          <div className="w-full sm:w-auto">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark">
              {getSetting('account_menu_title', 'Account')}
            </h2>
            <ul className="flex flex-col gap-3.5">
              {accountMenu.map((item: any, index: number) => (
                <li key={index}>
                  <Link
                    className="ease-out duration-200 hover:text-blue"
                    href={normalizeInternalLink(item.url)}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full sm:w-auto">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark">
              {getSetting('quick_links_title', 'Quick Link')}
            </h2>
            <ul className="flex flex-col gap-3">
              {quickLinks.map((item: any, index: number) => (
                <li key={index}>
                  <Link
                    className="ease-out duration-200 hover:text-blue"
                    href={normalizeInternalLink(item.url)}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full sm:w-auto">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark lg:text-right">
              {getSetting('app_download_title', 'Download App')}
            </h2>

            <p className="lg:text-right text-custom-sm mb-4">
              {getSetting('app_download_description', 'Save $3 With App & New User only')}
            </p>

            <ul className="flex flex-col lg:items-end gap-3">
              {getSetting('app_store_url') && (
                <li>
                  <a
                    className="inline-flex items-center gap-3 py-[9px] pl-4 pr-7.5 text-white rounded-md bg-dark ease-out duration-200 hover:bg-opacity-95"
                    href={getSetting('app_store_url')}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg className="fill-current" width="34" height="35" viewBox="0 0 34 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M29.5529 12.3412C29.3618 12.4871 25.9887 14.3586 25.9887 18.5198C25.9887 23.3331 30.2809 25.0358 30.4093 25.078C30.3896 25.1818 29.7275 27.41 28.1463 29.6804C26.7364 31.6783 25.264 33.6731 23.024 33.6731C20.7841 33.6731 20.2076 32.3918 17.6217 32.3918C15.1018 32.3918 14.2058 33.7152 12.1569 33.7152C10.1079 33.7152 8.6783 31.8664 7.03456 29.5961C5.13062 26.93 3.59229 22.7882 3.59229 18.8572C3.59229 12.552 7.756 9.20804 11.8538 9.20804C14.0312 9.20804 15.8462 10.6157 17.2133 10.6157C18.5144 10.6157 20.5436 9.12373 23.0207 9.12373C23.9595 9.12373 27.3327 9.20804 29.5529 12.3412Z" fill=""/>
                    </svg>
                    <div>
                      <span className="block text-custom-xs">Download on the</span>
                      <p className="font-medium">App Store</p>
                    </div>
                  </a>
                </li>
              )}

              {getSetting('play_store_url') && (
                <li>
                  <a
                    className="inline-flex items-center gap-3 py-[9px] pl-4 pr-8.5 text-white rounded-md bg-blue ease-out duration-200 hover:bg-opacity-95"
                    href={getSetting('play_store_url')}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg className="fill-current" width="34" height="35" viewBox="0 0 34 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5.45764 1.03125L19.9718 15.5427L23.7171 11.7973C18.5993 8.69224 11.7448 4.52679 8.66206 2.65395L6.59681 1.40278C6.23175 1.18039 5.84088 1.06062 5.45764 1.03125Z" fill=""/>
                    </svg>
                    <div>
                      <span className="block text-custom-xs">Get in On</span>
                      <p className="font-medium">Google Play</p>
                    </div>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="py-5 xl:py-7.5 bg-gray-1">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex gap-5 flex-wrap items-center justify-between">
            <p className="text-dark font-medium">
              &copy; {year}. {getSetting('copyright_text', 'All rights reserved')}.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <p className="font-medium">{getSetting('payment_methods_title', 'We Accept')}:</p>

              <div className="flex flex-wrap items-center gap-6">
                {paymentMethods.map((method: any, index: number) => (
                  <span key={index} aria-label={`payment system with ${method.name.toLowerCase()}`}>
                    <Image
                      src={method.image}
                      alt={method.name.toLowerCase()}
                      width={method.width}
                      height={method.height}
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