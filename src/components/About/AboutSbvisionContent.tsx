import Link from "next/link";
import type React from "react";
import type { AboutOverrides, AboutWhyIconKey } from "@/lib/cms/about-overrides";
import DOMPurify from "isomorphic-dompurify";

function mediaUrl(raw: string) {
  if (!raw) return "";
  if (raw.startsWith("http") || raw.startsWith("/")) return raw;
  return `/images/about/${raw}`;
}

function hasText(value?: string | null) {
  return Boolean(value && value.trim().length > 0);
}

function WhyIconSvg({ icon }: { icon: AboutWhyIconKey }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "#0EA5E9",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  } satisfies React.SVGProps<SVGSVGElement>;
  switch (icon) {
    case "check":
      return (
        <svg {...common}>
          <path d="M9 12l2 2 4-4" />
          <circle cx="12" cy="12" r="10" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      );
    case "arc":
      return (
        <svg {...common}>
          <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
          <line x1="12" y1="2" x2="12" y2="12" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "truck":
      return (
        <svg {...common}>
          <rect x="1" y="3" width="15" height="13" rx="2" />
          <path d="M16 8h5l2 4v3h-7V8z" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
          <line x1="1" y1="10" x2="23" y2="10" />
        </svg>
      );
  }
}

export type AboutSbvisionContentProps = {
  overrides?: AboutOverrides | null;
};

export default function AboutSbvisionContent({ overrides }: AboutSbvisionContentProps) {
  const o = overrides ?? {};
  const hero = o.hero ?? {};
  const stats = o.stats ?? [];
  const storyParagraphsHtml =
    o.story?.paragraphs?.map((html) =>
      typeof html === "string" ? DOMPurify.sanitize(html) : ""
    ) ?? [];
  const featureMain = o.story?.featureMain;
  const featureSideA = o.story?.featureSideA;
  const featureSideB = o.story?.featureSideB;
  const storeCards = o.story?.storeCards ?? [];

  const journey = {
    sectionLabel: o.journey?.sectionLabel ?? "",
    heading: o.journey?.heading ?? "",
    timeline: o.journey?.timeline ?? [],
    gallery: o.journey?.gallery ?? [],
  };

  const resilience = {
    sectionLabel: o.resilience?.sectionLabel ?? "",
    heading: o.resilience?.heading ?? "",
    paragraphs: o.resilience?.paragraphs ?? [],
    pullquote: o.resilience?.pullquote ?? "",
    badgeLabel: o.resilience?.badgeLabel ?? "",
    thanksgivingCaption: o.resilience?.thanksgivingCaption ?? "",
    grid: (o.resilience?.thanksgivingGrid ?? []).map((g) => ({ ...g, url: mediaUrl(g.url) })),
  };

  const whyCards = o.why?.cards ?? [];
  const communityPhotos = (o.community?.photos ?? []).map((p) => ({ ...p, url: mediaUrl(p.url) }));
  const promiseFromCms = Array.isArray(o.promise?.paragraphs) ? o.promise.paragraphs : [];

  const cta = {
    heading: o.cta?.heading ?? "",
    text: o.cta?.text ?? "",
    buttonLabel: o.cta?.buttonLabel ?? "",
    buttonHref: o.cta?.buttonHref ?? "",
  };

  return (
    <>
      {hasText(hero.eyebrow) ||
      hasText(hero.titleLead) ||
      hasText(hero.titleEmphasis) ||
      hasText(hero.tagline) ||
      hasText(hero.dividerText) ? (
        <header className="asv-hero" role="banner">
          {hasText(hero.eyebrow) ? <p className="asv-hero-eyebrow">{hero.eyebrow}</p> : null}
          {hasText(hero.titleLead) || hasText(hero.titleEmphasis) ? (
            <h1>
              {hero.titleLead}
              {hasText(hero.titleEmphasis) ? <em>{hero.titleEmphasis}</em> : null}
            </h1>
          ) : null}
          {hasText(hero.tagline) ? <p className="asv-hero-tagline">{hero.tagline}</p> : null}
          {hasText(hero.dividerText) ? (
            <div className="asv-hero-divider">
              <span>{hero.dividerText}</span>
            </div>
          ) : null}
        </header>
      ) : null}

      {stats.length > 0 ? (
        <section aria-label="Key milestones" className="asv-stats-bar">
          <div className="asv-stats-inner">
            {stats.map((s) => (
              <div className="asv-stat-item" key={s.label}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <main>
        {hasText(o.story?.sectionLabel) ||
        hasText(o.story?.heading) ||
        storyParagraphsHtml.length > 0 ||
        featureMain ||
        featureSideA ||
        featureSideB ||
        storeCards.length > 0 ? (
          <article className="asv-section" aria-labelledby="our-story-heading">
            {hasText(o.story?.sectionLabel) ? <p className="asv-section-label">{o.story?.sectionLabel}</p> : null}
            {hasText(o.story?.heading) ? <h2 id="our-story-heading">{o.story?.heading}</h2> : null}

            {storyParagraphsHtml.map((html, i) => (
              <div key={i} dangerouslySetInnerHTML={{ __html: html }} />
            ))}

            {featureMain || featureSideA || featureSideB ? (
              <div className="asv-photo-feature">
                {featureMain ? <img src={mediaUrl(featureMain.url)} alt={featureMain.alt} loading="lazy" /> : null}
                <div className="asv-photo-feature-side">
                  {featureSideA ? <img src={mediaUrl(featureSideA.url)} alt={featureSideA.alt} loading="lazy" /> : null}
                  {featureSideB ? <img src={mediaUrl(featureSideB.url)} alt={featureSideB.alt} loading="lazy" /> : null}
                </div>
              </div>
            ) : null}

            {storeCards.length > 0 ? (
              <div className="asv-store-photo-row">
                {storeCards.map((c, i) => (
                  <div className="asv-photo-card" key={`${c.caption}-${i}`}>
                    <img src={mediaUrl(c.image.url)} alt={c.image.alt} loading="lazy" />
                    <div className="asv-photo-caption">{c.caption}</div>
                  </div>
                ))}
              </div>
            ) : null}
          </article>
        ) : null}

        <div className="asv-ornament" aria-hidden={true}>
          · · ·
        </div>

        {hasText(journey.sectionLabel) ||
        hasText(journey.heading) ||
        journey.timeline.length > 0 ||
        journey.gallery.length > 0 ? (
          <section className="asv-section" aria-labelledby="journey-heading">
            <p className="asv-section-label">{journey.sectionLabel}</p>
            <h2 id="journey-heading">{journey.heading}</h2>

            <nav className="asv-timeline" aria-label="Company milestones">
              {journey.timeline.map((it, idx) => (
                <div className="asv-tl-item" key={`${it.yearLabel}-${idx}`}>
                  <div className="asv-tl-dot">
                    <span>•</span>
                  </div>
                  <div className="asv-tl-content">
                    <p className="asv-tl-year">{it.yearLabel}</p>
                    <h3>{it.title}</h3>
                    <p>{it.body}</p>
                  </div>
                </div>
              ))}
            </nav>

            <div className="asv-photo-grid-2" style={{ marginTop: 40 }}>
              {journey.gallery.map((slot, idx) => (
                <div className="asv-photo-card" key={`${slot.caption}-${idx}`}>
                  <img
                    src={mediaUrl(slot.image.url)}
                    alt={slot.image.alt}
                    loading="lazy"
                    style={{ height: 240, objectFit: "cover" }}
                  />
                  <div className="asv-photo-caption">{slot.caption}</div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {hasText(resilience.sectionLabel) ||
        hasText(resilience.heading) ||
        resilience.paragraphs.length > 0 ||
        hasText(resilience.pullquote) ||
        hasText(resilience.badgeLabel) ||
        resilience.grid.length > 0 ||
        hasText(resilience.thanksgivingCaption) ? (
          <section className="asv-resilience-block" aria-labelledby="resilience-heading">
            <div className="asv-resilience-inner">
              <p className="asv-section-label">{resilience.sectionLabel}</p>
              <h2 id="resilience-heading">{resilience.heading}</h2>

              {resilience.paragraphs.map((text, idx) => (
                <div
                  key={`resilience-p-${idx}`}
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text || "") }}
                />
              ))}

              {hasText(resilience.pullquote) ? (
                <div className="asv-pullquote">
                  <p>{resilience.pullquote}</p>
                </div>
              ) : null}

              {hasText(resilience.badgeLabel) ? (
                <div className="asv-thanksgiving-badge">{resilience.badgeLabel}</div>
              ) : null}

              {resilience.grid.length > 0 ? (
                <div className="asv-thanksgiving-grid" style={{ marginTop: 36 }}>
                  {resilience.grid.map((photo, idx) => (
                    <div className="asv-photo-card" key={`${photo.url}-${idx}`}>
                      <img src={mediaUrl(photo.url)} alt={photo.alt} loading="lazy" />
                    </div>
                  ))}
                </div>
              ) : null}

              {hasText(resilience.thanksgivingCaption) ? (
                <p
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,0.45)",
                    marginTop: 16,
                    textAlign: "center",
                    fontStyle: "italic",
                  }}
                >
                  {resilience.thanksgivingCaption}
                </p>
              ) : null}
            </div>
          </section>
        ) : null}

        {hasText(o.why?.sectionLabel) || hasText(o.why?.heading) || hasText(o.why?.intro) || whyCards.length > 0 ? (
          <section className="asv-section" aria-labelledby="why-heading">
            <p className="asv-section-label">{o.why?.sectionLabel}</p>
            <h2 id="why-heading">{o.why?.heading}</h2>
            {hasText(o.why?.intro) ? <p>{o.why?.intro}</p> : null}

            <div className="asv-why-grid" role="list">
              {whyCards.map((card) => (
                <div className="asv-why-card" role="listitem" key={card.title}>
                  <div className="asv-why-icon" aria-hidden>
                    <WhyIconSvg icon={card.icon} />
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {hasText(o.community?.sectionLabel) ||
        hasText(o.community?.heading) ||
        hasText(o.community?.intro) ||
        communityPhotos.length > 0 ? (
          <section className="asv-section" aria-labelledby="customers-heading" style={{ paddingBottom: 40 }}>
            <p className="asv-section-label">{o.community?.sectionLabel}</p>
            <h2 id="customers-heading">{o.community?.heading}</h2>
            {hasText(o.community?.intro) ? <p>{o.community?.intro}</p> : null}
            <div className="asv-photo-grid-3" style={{ marginTop: 28 }}>
              {communityPhotos.map((p, i) => (
                <div className="asv-photo-card" key={`${p.url}-${i}`}>
                  <img
                    src={p.url}
                    alt={p.alt}
                    loading="lazy"
                    style={{ height: 220, objectFit: "cover" }}
                  />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {hasText(o.promise?.sectionLabel) ||
        hasText(o.promise?.motto) ||
        hasText(o.promise?.heading) ||
        promiseFromCms.length > 0 ? (
          <section className="asv-promise-block" aria-labelledby="promise-heading">
            <div className="asv-promise-inner">
              <p className="asv-section-label">{o.promise?.sectionLabel}</p>
              {hasText(o.promise?.motto) ? <em className="asv-promise-motto">{o.promise?.motto}</em> : null}
              <h2 id="promise-heading">{o.promise?.heading}</h2>
              {promiseFromCms.map((text, idx) => (
                <div
                  key={`${idx}-${text.slice(0, 40)}`}
                  style={idx === 1 ? { marginTop: 16 } : undefined}
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(String(text ?? "")) }}
                />
              ))}
            </div>
          </section>
        ) : null}

        {hasText(cta.heading) || hasText(cta.text) || (hasText(cta.buttonLabel) && hasText(cta.buttonHref)) ? (
          <section className="asv-cta-block" aria-labelledby="cta-heading">
            {hasText(cta.heading) ? <h2 id="cta-heading">{cta.heading}</h2> : null}
            {hasText(cta.text) ? <p>{cta.text}</p> : null}
            {hasText(cta.buttonLabel) && hasText(cta.buttonHref) ? (
              <Link href={cta.buttonHref} className="asv-cta-btn">
                {cta.buttonLabel}
              </Link>
            ) : null}
          </section>
        ) : null}
      </main>
    </>
  );
}
