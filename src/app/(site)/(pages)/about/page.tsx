import Breadcrumb from "@/components/Common/Breadcrumb";
import {
  aboutHero,
  aboutOurStoryParagraphs,
  aboutPageSourceUrl,
  aboutWhyChooseUs,
} from "@/lib/content/about-sbvision";
import { pageDescriptions } from "@/lib/site-metadata";
import { BadgeCheck, Headphones, Tag } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description: pageDescriptions.about,
};

const whyIcons = [BadgeCheck, Tag, Headphones] as const;

export default function AboutPage() {
  return (
    <main>
      <Breadcrumb title="About Us" pages={["about"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="bg-white rounded-xl shadow-1 p-8 sm:p-10 lg:p-12">
            <p className="text-custom-sm font-medium uppercase tracking-wide text-blue mb-3">
              SB Vision
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-dark mb-4">{aboutHero.title}</h2>
            <p className="text-dark-2 text-lg leading-relaxed max-w-3xl mb-12 border-b border-gray-3 pb-10">
              {aboutHero.lead}
            </p>

            <h3 className="text-xl font-semibold text-dark mb-5">Our Story</h3>
            <div className="space-y-4 text-dark-2 leading-relaxed max-w-3xl mb-14">
              {aboutOurStoryParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <h3 className="text-xl font-semibold text-dark mb-6">Why Choose Us</h3>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {aboutWhyChooseUs.map((item, i) => {
                const Icon = whyIcons[i];
                return (
                  <li
                    key={item.title}
                    className="rounded-lg border border-gray-3 bg-gray-1/80 p-6 transition-shadow hover:shadow-1"
                  >
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-blue/10 text-blue">
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                    </div>
                    <h4 className="font-semibold text-dark mb-2">{item.title}</h4>
                    <p className="text-custom-sm text-dark-2 leading-relaxed">{item.description}</p>
                  </li>
                );
              })}
            </ul>

            <p className="mt-12 text-custom-sm text-dark-4">
              Content reflects the About page at{" "}
              <a
                href={aboutPageSourceUrl}
                className="text-blue hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                sbvision.com.np
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
