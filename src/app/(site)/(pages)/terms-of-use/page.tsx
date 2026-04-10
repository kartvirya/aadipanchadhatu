import Breadcrumb from "@/components/Common/Breadcrumb";
import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Terms of use",
  description: pageDescriptions.termsOfUse,
};

export default function TermsOfUsePage() {
  return (
    <main>
      <Breadcrumb title="Terms of Use" pages={["terms of use"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="bg-white rounded-xl shadow-1 p-8">
            <h2 className="text-xl font-semibold text-dark mb-4">Terms of Use</h2>
            <p className="text-dark-2 mb-4">
              By using our website and services, you agree to these terms. Please read them carefully.
            </p>
            <p className="text-dark-2 mb-4">
              For any questions about our terms, please contact us through our Contact page.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
