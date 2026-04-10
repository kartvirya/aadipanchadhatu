import Breadcrumb from "@/components/Common/Breadcrumb";
import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "FAQ",
  description: pageDescriptions.faq,
};

export default function FAQPage() {
  return (
    <main>
      <Breadcrumb title="FAQ" pages={["faq"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="bg-white rounded-xl shadow-1 p-8">
            <h2 className="text-xl font-semibold text-dark mb-4">Frequently Asked Questions</h2>
            <p className="text-dark-2 mb-4">
              Find answers to common questions about our products, shipping, payments, and more.
            </p>
            <p className="text-dark-2 mb-4">
              For additional support, please visit our Contact page.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
