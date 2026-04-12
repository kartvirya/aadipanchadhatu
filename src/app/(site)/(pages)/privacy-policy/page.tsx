import Breadcrumb from "@/components/Common/Breadcrumb";
import { Metadata } from "next";
import Link from "next/link";
import { pageDescriptions, SITE_NAME } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: pageDescriptions.privacyPolicy,
};

const LAST_UPDATED = "April 12, 2026";

export default function PrivacyPolicyPage() {
  return (
    <main>
      <Breadcrumb title="Privacy Policy" pages={["privacy policy"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="bg-white rounded-xl shadow-1 p-6 sm:p-8 lg:p-10">
            <header className="mb-8 border-b border-gray-3 pb-6">
              <h1 className="text-2xl sm:text-3xl font-semibold text-dark mb-2">
                Privacy Policy
              </h1>
              <p className="text-sm text-dark-4">
                {SITE_NAME} (“we”, “us”, “our”) respects your privacy. This policy describes how we
                collect, use, store, and share personal information when you use our website, mobile
                experience, and related services (together, the “Services”).
              </p>
              <p className="text-sm text-dark-4 mt-2">
                <strong className="text-dark">Last updated:</strong> {LAST_UPDATED}
              </p>
            </header>

            <article
              className="prose prose-sm sm:prose-base max-w-none text-dark
                prose-headings:font-semibold prose-headings:text-dark prose-h2:text-xl prose-h2:mt-10 prose-h2:mb-3
                prose-h3:text-lg prose-h3:mt-8 prose-h3:mb-2
                prose-p:text-dark-2 prose-p:leading-relaxed prose-p:mb-4
                prose-ul:text-dark-2 prose-ul:my-4 prose-li:my-1
                prose-strong:text-dark
                prose-a:text-blue prose-a:no-underline hover:prose-a:underline"
            >
              <h2>1. Who this policy applies to</h2>
              <p>
                This policy applies to visitors, account holders, and customers who interact with{" "}
                {SITE_NAME} online, including when you browse products, create an account, place an
                order, pay, receive delivery updates, or contact support.
              </p>

              <h2>2. Information we collect</h2>
              <p>Depending on how you use the Services, we may collect:</p>
              <ul>
                <li>
                  <strong>Account and profile data</strong> — such as name, email address, phone
                  number, and password (stored in a secure, hashed form where applicable).
                </li>
                <li>
                  <strong>Order and transaction data</strong> — billing and shipping details,
                  items purchased, order history, payment method (for example, cash on delivery or
                  digital wallet), amounts, and transaction references provided by payment partners.
                </li>
                <li>
                  <strong>Communications</strong> — messages you send us via forms, email, or
                  support channels, including feedback and dispute information.
                </li>
                <li>
                  <strong>Technical and usage data</strong> — such as IP address, browser type,
                  device identifiers, general location derived from IP, pages viewed, and
                  timestamps. We may use cookies and similar technologies as described below.
                </li>
              </ul>
              <p>
                We do not knowingly collect sensitive categories of data (such as health
                information) unless you voluntarily provide them in a support context where they are
                necessary to resolve your request.
              </p>

              <h2>3. How we use your information</h2>
              <p>We use personal information to:</p>
              <ul>
                <li>Create and manage your account;</li>
                <li>Process, fulfil, and ship orders, and provide customer support;</li>
                <li>Authenticate payments and prevent fraud;</li>
                <li>Send service-related notices (for example, order confirmations and delivery updates);</li>
                <li>Improve the Services, security, and user experience;</li>
                <li>Comply with legal obligations and enforce our terms; and</li>
                <li>
                  Send marketing communications where permitted by law and, where required, only
                  with your consent (you may opt out of promotional emails using the link provided in
                  those messages).
                </li>
              </ul>

              <h2>4. Cookies and similar technologies</h2>
              <p>
                We use cookies and similar technologies to keep you signed in, remember preferences,
                maintain shopping sessions, measure traffic, and improve the site. You can control
                cookies through your browser settings; disabling some cookies may limit certain
                features (such as staying logged in or keeping items in your cart).
              </p>

              <h2>5. How we share information</h2>
              <p>
                We do not sell your personal information. We may share information with the following
                categories of recipients, only as needed to operate the Services:
              </p>
              <ul>
                <li>
                  <strong>Payment and fraud providers</strong> — to process payments and verify
                  transactions (for example, digital wallet or card processors). They process data
                  under their own policies and regulatory requirements.
                </li>
                <li>
                  <strong>Logistics and delivery partners</strong> — to deliver orders and provide
                  tracking. They typically receive name, phone, and delivery address.
                </li>
                <li>
                  <strong>Hosting, analytics, and IT vendors</strong> — who provide infrastructure,
                  security monitoring, or analytics on our instructions and under appropriate
                  agreements.
                </li>
                <li>
                  <strong>Legal and safety</strong> — when we believe disclosure is required by law,
                  court order, or government request, or is necessary to protect rights, safety, or
                  property.
                </li>
                <li>
                  <strong>Business transfers</strong> — in connection with a merger, acquisition, or
                  sale of assets, subject to safeguards for your information.
                </li>
              </ul>

              <h2>6. Data retention</h2>
              <p>
                We retain personal information for as long as your account is active, as needed to
                provide the Services, and for a reasonable period afterwards to resolve disputes,
                enforce agreements, and meet legal, tax, and accounting requirements. Retention
                periods may vary depending on the type of data and local obligations.
              </p>

              <h2>7. Security</h2>
              <p>
                We implement technical and organisational measures designed to protect personal
                information against unauthorised access, loss, or alteration. No method of
                transmission over the internet is completely secure; we encourage you to use strong
                passwords and protect your account credentials.
              </p>

              <h2>8. Your choices and rights</h2>
              <p>Depending on applicable law, you may have the right to:</p>
              <ul>
                <li>Access or receive a copy of personal information we hold about you;</li>
                <li>Request correction of inaccurate information;</li>
                <li>Request deletion of your information, subject to legal exceptions;</li>
                <li>Object to or restrict certain processing; and</li>
                <li>Withdraw consent where processing is based on consent.</li>
              </ul>
              <p>
                To exercise these rights, contact us using the details below. We may need to verify
                your identity before responding.
              </p>

              <h2>9. Children</h2>
              <p>
                The Services are not directed at children under the age at which parental consent is
                required for online services in your jurisdiction. If you believe we have collected
                information from a child inappropriately, please contact us and we will take
                appropriate steps.
              </p>

              <h2>10. Third-party sites</h2>
              <p>
                Our website may link to third-party websites or services. We are not responsible for
                their privacy practices. We encourage you to read their privacy policies before
                providing personal information.
              </p>

              <h2>11. International transfers</h2>
              <p>
                Your information may be processed in Nepal and, where we use service providers
                abroad, in other countries that may have different data protection laws. When we
                transfer data internationally, we take steps we consider appropriate to protect your
                information in line with this policy.
              </p>

              <h2>12. Changes to this policy</h2>
              <p>
                We may update this Privacy Policy from time to time. We will post the revised version
                on this page and update the “Last updated” date. For material changes, we may provide
                additional notice (for example, by email or a notice on the website). Continued use of
                the Services after changes become effective constitutes your acknowledgment of the
                updated policy, where permitted by law.
              </p>

              <h2>13. Contact us</h2>
              <p>
                If you have questions about this Privacy Policy or how we handle personal
                information, please contact us via our{" "}
                <Link href="/contact">Contact</Link> page or at{" "}
                <a href="mailto:info@sbvision.com.np">info@sbvision.com.np</a>.
              </p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
