import BlogSectionRenderer from "@/components/admin/BlogSectionRenderer";
import type { CertificationsAchievementsContent } from "@/lib/cms/certifications-achievements";

type Props = {
  content: CertificationsAchievementsContent;
};

export default function CertificationsAchievementsContent({ content }: Props) {
  const hero = content.hero ?? {};
  const certificates = content.certificates ?? [];
  const achievements = content.achievements ?? [];

  return (
    <section className="py-12 md:py-16 bg-gray-1">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0 space-y-10">
        <header className="text-center max-w-3xl mx-auto">
          {hero.eyebrow ? (
            <p className="text-sm uppercase tracking-[0.18em] text-blue font-medium">{hero.eyebrow}</p>
          ) : null}
          <h2 className="text-3xl md:text-4xl font-bold text-dark mt-2">
            {hero.title || "Certifications & Achievements"}
          </h2>
          {hero.tagline ? <p className="text-dark-4 mt-3">{hero.tagline}</p> : null}
        </header>

        {content.contentSections && content.contentSections.length > 0 ? (
          <div className="bg-white rounded-xl shadow-1 p-5 md:p-8">
            <BlogSectionRenderer sections={content.contentSections} />
          </div>
        ) : null}

        <div className="space-y-4">
          <h3 className="text-2xl font-semibold text-dark">Certificates</h3>
          {certificates.length === 0 ? (
            <p className="text-dark-4">Certificates will appear here soon.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {certificates.map((item, idx) => (
                <article key={`${item.title}-${idx}`} className="bg-white rounded-xl shadow-1 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt || item.title}
                    className="w-full h-52 object-cover"
                    loading="lazy"
                  />
                  <div className="p-4">
                    <h4 className="font-semibold text-dark">{item.title}</h4>
                    {item.caption ? <p className="text-sm text-dark-4 mt-1">{item.caption}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-2xl font-semibold text-dark">Achievements</h3>
          {achievements.length === 0 ? (
            <p className="text-dark-4">Achievements will appear here soon.</p>
          ) : (
            <div className="space-y-4">
              {achievements.map((item, idx) => (
                <article
                  key={`${item.title}-${idx}`}
                  className="bg-white rounded-xl shadow-1 p-4 md:p-5 flex flex-col md:flex-row gap-4"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt || item.title}
                      className="w-full md:w-52 h-36 object-cover rounded-lg"
                      loading="lazy"
                    />
                  ) : null}
                  <div className="flex-1">
                    {item.year ? <p className="text-xs font-semibold uppercase tracking-wider text-blue">{item.year}</p> : null}
                    <h4 className="text-lg font-semibold text-dark">{item.title}</h4>
                    {item.description ? <p className="text-dark-4 mt-1">{item.description}</p> : null}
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

