import Breadcrumb from "@/components/Common/Breadcrumb";
import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Refund policy",
  description: pageDescriptions.refundPolicy,
};

export default function RefundPolicyPage() {
  return (
    <main>
      <Breadcrumb title="Refund Policy" pages={["refund policy"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="bg-white rounded-xl shadow-1 p-8">
            <h2 className="text-xl font-semibold text-dark mb-4">Refund Policy</h2>
            <p className="text-dark-2 mb-4">
              We strive to ensure your satisfaction. If you are not satisfied with your purchase, please contact us for refund or return options.
            </p>
            <p className="text-dark-2 mb-4">
              For refund requests and eligibility, please visit our Contact page or reach out to our support team.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
