import BlogSectionRenderer from "@/components/admin/BlogSectionRenderer";
import type { CertificationsAchievementsContent } from "@/lib/cms/certifications-achievements";
import { Award, BadgeCheck, Shield, Sparkles } from "lucide-react";

type Props = {
  content: CertificationsAchievementsContent;
};

const trustPillars = [
  { icon: BadgeCheck, label: "Verified Materials" },
  { icon: Shield, label: "Quality Assured" },
  { icon: Award, label: "Artisan Crafted" },
  { icon: Sparkles, label: "Sacred Tradition" },
];

export default function CertificationsAchievementsContent({ content }: Props) {
  const hero = content.hero ?? {};
  const certificates = content.certificates ?? [];
  const achievements = content.achievements ?? [];

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0 space-y-12">
        <header className="text-center max-w-3xl mx-auto">
          {hero.eyebrow ? (
            <p className="aadi-section-eyebrow justify-center mb-3">{hero.eyebrow}</p>
          ) : null}
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-cream tracking-wide">
            {hero.title || "Certifications & Achievements"}
          </h1>
          {hero.tagline ? (
            <p className="text-cream-muted mt-4 leading-relaxed">{hero.tagline}</p>
          ) : null}
          <div className="aadi-divider mt-8" />
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {trustPillars.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="aadi-card flex flex-col items-center gap-2 p-4 text-center"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/25 bg-gold/5">
                <Icon className="h-5 w-5 text-gold" strokeWidth={1.75} aria-hidden />
              </div>
              <span className="text-xs font-medium text-cream sm:text-sm">{label}</span>
            </div>
          ))}
        </div>

        {content.contentSections && content.contentSections.length > 0 ? (
          <div className="aadi-card p-5 md:p-8 aadi-ornament-border">
            <BlogSectionRenderer sections={content.contentSections} />
          </div>
        ) : null}

        <div className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="aadi-section-eyebrow mb-2">Recognition</p>
              <h2 className="aadi-section-title text-xl sm:text-2xl">Certificates</h2>
            </div>
          </div>
          {certificates.length === 0 ? (
            <div className="aadi-card p-8 text-center">
              <p className="text-cream-muted">
                Official certificates and documentation will be published here. Our team is
                preparing verified records of our craftsmanship standards.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {certificates.map((item, idx) => (
                <article key={`${item.title}-${idx}`} className="aadi-card overflow-hidden group">
                  <div className="overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt || item.title}
                      className="w-full h-52 object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-cream">{item.title}</h3>
                    {item.caption ? (
                      <p className="text-sm text-cream-muted mt-1">{item.caption}</p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <p className="aadi-section-eyebrow mb-2">Our Journey</p>
            <h2 className="aadi-section-title text-xl sm:text-2xl">Achievements</h2>
          </div>
          {achievements.length === 0 ? (
            <div className="aadi-card p-8 text-center">
              <p className="text-cream-muted">Achievements will appear here soon.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {achievements.map((item, idx) => (
                <article
                  key={`${item.title}-${idx}`}
                  className="aadi-card p-4 md:p-6 flex flex-col md:flex-row gap-5"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt || item.title}
                      className="w-full md:w-48 h-36 object-cover rounded-lg shrink-0"
                      loading="lazy"
                    />
                  ) : (
                    <div className="hidden md:flex w-12 h-12 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/5">
                      <span className="font-display text-lg text-gold">{idx + 1}</span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    {item.year ? (
                      <p className="text-xs font-semibold uppercase tracking-wider text-gold mb-1">
                        {item.year}
                      </p>
                    ) : null}
                    <h3 className="text-lg font-semibold text-cream">{item.title}</h3>
                    {item.description ? (
                      <p className="text-cream-muted mt-2 leading-relaxed">{item.description}</p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
