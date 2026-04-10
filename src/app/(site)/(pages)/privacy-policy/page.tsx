import Breadcrumb from "@/components/Common/Breadcrumb";
import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: pageDescriptions.privacyPolicy,
};

export default function PrivacyPolicyPage() {
  return (
    <main>
      <Breadcrumb title="Privacy Policy" pages={["privacy policy"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="bg-white rounded-xl shadow-1 p-8">
            <h2 className="text-xl font-semibold text-dark mb-4">Privacy Policy</h2>
            <p className="text-dark-2 mb-4">
              Your privacy is important to us. This policy outlines how we collect, use, and protect your personal information.
            </p>
            <p className="text-dark-2 mb-4">
              For any questions regarding our privacy practices, please contact us through our Contact page.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
