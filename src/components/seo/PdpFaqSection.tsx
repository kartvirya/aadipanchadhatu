import type { PdpFaqItem } from "@/lib/seo/pdp-faq";

export default function PdpFaqSection({ faqs }: { faqs: PdpFaqItem[] }) {
  if (!faqs.length) return null;

  return (
    <section className="border-t border-gray-3 bg-gray-2/40" aria-labelledby="pdp-faq-heading">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 py-12 lg:py-16">
        <h2 id="pdp-faq-heading" className="text-xl lg:text-2xl font-semibold text-dark mb-6">
          Frequently asked questions
        </h2>
        <div className="max-w-[800px] flex flex-col gap-3">
          {faqs.map((f) => (
            <details
              key={f.question}
              className="group rounded-lg bg-white border border-gray-3 px-4 py-3 shadow-1 open:shadow-md"
            >
              <summary className="cursor-pointer font-medium text-dark list-none flex justify-between gap-3 items-center [&::-webkit-details-marker]:hidden">
                <span>{f.question}</span>
                <span className="text-dark-4 text-lg shrink-0 group-open:rotate-180 transition-transform">
                  ▼
                </span>
              </summary>
              <p className="mt-3 text-sm sm:text-base text-dark-4 leading-relaxed border-t border-gray-3 pt-3">
                {f.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
