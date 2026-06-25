"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Header from "../../components/Header";
import DynamicFooter from "../../components/Footer/DynamicFooter";

import { ModalProvider } from "../context/QuickViewModalContext";
import { CartModalProvider } from "../context/CartSidebarModalContext";
import { CompareProvider } from "../context/CompareContext";
import { ReduxProvider } from "@/redux/provider";
import QuickViewModal from "@/components/Common/QuickViewModal";
import CartSidebarModal from "@/components/Common/CartSidebarModal";
import { PreviewSliderProvider } from "../context/PreviewSliderContext";
import PreviewSliderModal from "@/components/Common/PreviewSlider";

import ScrollToTop from "@/components/Common/ScrollToTop";
import PreLoader from "@/components/Common/PreLoader";
import MobileBottomNav from "@/components/Common/MobileBottomNav";
import { ThemeProvider } from "@/context/ThemeContext";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState<boolean>(true);
  const pathname = usePathname();
  const isDiscover = pathname.startsWith("/discover");

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  return (
    <>
      {loading ? (
        <PreLoader />
      ) : (
        <>
          <ThemeProvider>
          <ReduxProvider>
            <CartModalProvider>
              <CompareProvider>
              <ModalProvider>
                <PreviewSliderProvider>
                  <div className={`aadi-storefront ${isDiscover ? "" : "pb-16 md:pb-0"}`}>
                    {!isDiscover && <Header />}
                    {children}
                  </div>

                  <QuickViewModal />
                  <CartSidebarModal />
                  <PreviewSliderModal />
                  {!isDiscover && <DynamicFooter />}
                  {!isDiscover && <MobileBottomNav />}
                </PreviewSliderProvider>
              </ModalProvider>
              </CompareProvider>
            </CartModalProvider>
          </ReduxProvider>
          </ThemeProvider>
          <ScrollToTop />
        </>
      )}
    </>
  );
}
