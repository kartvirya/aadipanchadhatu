import Link from "next/link";
import type React from "react";
import type { AboutOverrides, AboutWhyIconKey } from "@/lib/cms/about-overrides";
import DOMPurify from "isomorphic-dompurify";

const imgLocal = (name: string) => `/images/about/${name}`;

function mediaUrl(raw: string) {
  if (raw.startsWith("http") || raw.startsWith("/")) return raw;
  return imgLocal(raw);
}

const DEFAULT_STATS = [
  { value: "35+", label: "Years of Service" },
  { value: "2", label: "Stores in Kathmandu" },
  { value: "1000s", label: "Loyal Customers" },
  { value: "100%", label: "Genuine Products" },
  { value: "2026", label: "Nationwide Online" },
] as const;

const DEFAULT_TIMELINE = [
  {
    yearLabel: "1991 · 2048 B.S.",
    title: "Founded in Bishalnagar",
    body:
      "Mr. Suraj Basnet opens a small electronics repair shop, servicing TVs, radios, cassette players, and telephones for the Kathmandu community.",
  },
  {
    yearLabel: "2006",
    title: "A Son Joins the Mission",
    body:
      "Mr. Sujan Basnet becomes Co-Founder, bringing fresh expertise in mobile technology. The business expands into mobile phone repair and retail sales.",
  },
  {
    yearLabel: "2015",
    title: "Second Store Opens",
    body:
      "Growing customer demand leads to a dedicated second outlet for mobile accessories, repairs, and electronic gadgets — doubling the family’s reach in Kathmandu.",
  },
  {
    yearLabel: "2022",
    title: "Tested — And Unbroken",
    body:
      "A devastating robbery shakes the business to its core. Goods and cash worth nearly NPR 4 million are stolen. Yet with the support of loyal customers and their family bond, the Basnets refuse to give up.",
  },
  {
    yearLabel: "2023 · Magh 19, 2079",
    title: "Thanksgiving — \"Thief Day\"",
    body:
      "Exactly one year after the robbery, SB Vision hosts a special Thanksgiving and appreciation event to honour every customer and well-wisher who stood by them through their darkest chapter.",
  },
  {
    yearLabel: "April 14, 2026 · Baisakh 1, 2083",
    title: "sbvision.com.np Goes Live",
    body:
      "SB Vision launches its nationwide e-commerce platform, bringing genuine mobile accessories with fast delivery and trusted after-sales support to every corner of Nepal.",
  },
] as const;

const THANKSGIVING_DEFAULT: { url: string; alt: string }[] = (
  [
    ["IMG_0092.JPG", "SB Vision Token of Love award ceremony – Thanksgiving event"],
    ["IMG_0104.JPG", "SB Vision presenting Token of Love to loyal customer"],
    ["IMG_0115.JPG", "Token of Love distribution at SB Vision Thanksgiving event"],
    ["IMG_0189.JPG", "SB Vision founders with customers at Thanksgiving ceremony"],
    ["IMG_0209.JPG", "SB Vision Token of Love presented to valued partner"],
    ["IMG_0302.JPG", "SB Vision family and customers at Thanksgiving event"],
    ["IMG_0317.JPG", "SB Vision team celebrating resilience with loyal supporters"],
    ["IMG_0415.JPG", "SB Vision Token of Love – gratitude expressed to well-wishers"],
  ] as const
).map(([f, alt]) => ({ url: imgLocal(f), alt }));

const DEFAULT_WHY_CARDS: { icon: AboutWhyIconKey; title: string; body: string }[] = [
  {
    icon: "check",
    title: "100% Genuine Products",
    body: "Every item we sell — from phone covers to chargers — is thoroughly vetted. We stock no duplicates, no compromised quality. Your device deserves better.",
  },
  {
    icon: "layers",
    title: "Affordable, Fair Prices",
    body:
      "Quality should not cost a fortune. We offer competitive prices with regular customer-friendly offers — because we believe good service is for everyone.",
  },
  {
    icon: "arc",
    title: "Strong After-Sales Support",
    body:
      "The relationship does not end at checkout. We back most products with warranty and dedicated after-sales support, because your satisfaction is our real measure of success.",
  },
  {
    icon: "clock",
    title: "35+ Years of Expertise",
    body:
      "Every team member carries forward decades of hands-on knowledge in mobile technology, repair, and customer care. You are in experienced hands.",
  },
  {
    icon: "truck",
    title: "Nationwide Delivery",
    body:
      "We partner with trusted logistics providers to deliver anywhere in Nepal — reliably, quickly, and with full care for your order.",
  },
  {
    icon: "shield",
    title: "Secure Payment Options",
    body:
      "Shop with confidence using Cash on Delivery (COD), eSewa, Khalti, IME Pay, or direct bank transfer — whichever is most convenient for you.",
  },
];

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

  const hero = {
    eyebrow:
      o.hero?.eyebrow ??
      "Est. 1991 · Bishalnagar, Kathmandu, Nepal",
    titleLead: o.hero?.titleLead ?? "A Family Legacy Built on ",
    titleEmphasis: o.hero?.titleEmphasis ?? "Trust & Resilience",
    tagline:
      o.hero?.tagline ??
      "From a single repair bench to Nepal's most trusted mobile accessories destination — over 35 years of honest service.",
    dividerText: o.hero?.dividerText ?? "The SB Vision Story",
  };

  const stats = (o.stats && o.stats.length > 0 ? o.stats : DEFAULT_STATS) as typeof DEFAULT_STATS;

  const storyParagraphsHtml =
    o.story?.paragraphs?.map((html) =>
      typeof html === "string" ? DOMPurify.sanitize(html) : ""
    ) ?? null;

  const storyDefaultJsx = (
    <>
      <p>
        SB Vision was founded in <strong>2048 B.S. (1991 A.D.)</strong> by{" "}
        <strong>Mr. Suraj Basnet</strong> in the heart of Bishalnagar, Kathmandu. What began as a modest
        electronics repair workshop — servicing televisions, radios, cassette players, and telephones for the
        local community — was built on a single, unshakeable promise: honest service at a fair price.
      </p>
      <p>
        In <strong>2006</strong>, Mr. Suraj&apos;s son, <strong>Mr. Sujan Basnet</strong>, joined as
        Co-Founder after completing his education and gaining professional training in mobile technology.
        Father and son stood side by side behind the same counter, day after day, expanding into mobile phone
        repair and sales while deepening the trust that generations of Kathmandu families had placed in them.
      </p>
      <p>
        By <strong>2015</strong>, demand had grown enough to open a second location — dedicated entirely to
        mobile accessories, repairs, and electronic gadgets. Today, this father-son partnership continues to
        serve thousands of loyal customers across Nepal with the same passion and integrity that defined day
        one.
      </p>
    </>
  );

  const featureMain = o.story?.featureMain ?? {
    url: imgLocal("unnamed__12_.webp"),
    alt: "Suraj Electronics Center – the original store at Bishalnagar, Kathmandu",
  };
  const featureSideA = o.story?.featureSideA ?? {
    url: imgLocal("unnamed__11_.webp"),
    alt: "SB Vision store exterior – Mobile Repair & Accessories, Bishalnagar",
  };
  const featureSideB = o.story?.featureSideB ?? {
    url: imgLocal("unnamed__13_.webp"),
    alt: "Customers being served at the SB Vision store",
  };

  const storeCards =
    o.story?.storeCards && o.story.storeCards.length >= 3
      ? o.story.storeCards
      : ([
          {
            caption: "Our store — stocked with 1000s of genuine accessories",
            image: {
              url: imgLocal("unnamed__5_.webp"),
              alt: "SB Vision store interior showing full product range",
            },
          },
          {
            caption: "Every accessory your phone needs, under one roof",
            image: {
              url: imgLocal("unnamed__6_.webp"),
              alt: "SB Vision product shelves – phone covers, earphones, chargers",
            },
          },
          {
            caption: "The SB Vision counter — serving Kathmandu every day",
            image: {
              url: imgLocal("unnamed__9_.webp"),
              alt: "SB Vision branded counter with computer system",
            },
          },
        ] as const);

  const journey = {
    sectionLabel: o.journey?.sectionLabel ?? "Our Journey",
    heading: o.journey?.heading ?? "Three Decades of Growth",
    timeline:
      o.journey?.timeline && o.journey.timeline.length > 0
        ? o.journey.timeline
        : DEFAULT_TIMELINE,
    gallery:
      o.journey?.gallery && o.journey.gallery.length >= 2
        ? o.journey.gallery
        : ([
            {
              caption: "Happy customers — the heart of everything we do",
              image: {
                url: imgLocal("unnamed__3_.webp"),
                alt: "SB Vision staff with happy customers showing their new phones",
              },
            },
            {
              caption: "Our team, always ready to help",
              image: {
                url: imgLocal("unnamed__4_.webp"),
                alt: "SB Vision team serving customers at the store counter",
              },
            },
          ] as const),
  };

  const resilience = {
    sectionLabel: o.resilience?.sectionLabel ?? "Our Strength",
    heading: o.resilience?.heading ?? "When the Worst Happened, We Chose to Rise",
    pullquote: o.resilience?.pullquote ?? `"They took our goods. They could not take our spirit."`,
    badgeLabel:
      o.resilience?.badgeLabel ?? "♥ Magh 19, 2079 B.S. — Annual Thanksgiving Celebration",
    thanksgivingCaption:
      o.resilience?.thanksgivingCaption ??
      "Magh 19, 2079 B.S. — Token of Love distribution ceremony honouring our loyal customers & supporters",
    grid:
      o.resilience?.thanksgivingGrid &&
      (o.resilience.thanksgivingGrid.length === 8 || o.resilience.thanksgivingGrid.length > 0)
        ? o.resilience.thanksgivingGrid.map((g) => ({
            ...g,
            url: mediaUrl(g.url),
          }))
        : THANKSGIVING_DEFAULT,
  };

  const whyCards =
    (o.why?.cards && o.why.cards.length >= 6 ? o.why.cards : DEFAULT_WHY_CARDS) as typeof DEFAULT_WHY_CARDS;

  const communityPhotos =
    o.community?.photos && o.community.photos.length >= 3
      ? o.community.photos.map((p) => ({ ...p, url: mediaUrl(p.url) }))
      : [
          {
            url: imgLocal("unnamed.webp"),
            alt: "SB Vision staff member assisting a customer outside the store",
          },
          {
            url: imgLocal("WhatsApp_Image_2022-05-28_at_7_32_49_AM__2_.webp"),
            alt: "Young customers with their new phones at SB Vision store",
          },
          {
            url: imgLocal("unnamed__11_.webp"),
            alt: "SB Vision store front – Mobile Repair & Accessories",
          },
        ];

  const promiseFromCms =
    Array.isArray(o.promise?.paragraphs) && (o.promise?.paragraphs?.length ?? 0) >= 2
      ? o.promise!.paragraphs!
      : null;

  const cta = {
    heading: o.cta?.heading ?? "Ready to Experience the SB Vision Difference?",
    text:
      o.cta?.text ?? "Genuine products. Fast delivery. Trusted by thousands across Nepal.",
    buttonLabel: o.cta?.buttonLabel ?? "Shop Mobile Accessories",
    buttonHref: o.cta?.buttonHref ?? "/shop-with-sidebar",
  };

  return (
    <>
      <header className="asv-hero" role="banner">
        <p className="asv-hero-eyebrow">{hero.eyebrow}</p>
        <h1>
          {hero.titleLead}
          <em>{hero.titleEmphasis}</em>
        </h1>
        <p className="asv-hero-tagline">{hero.tagline}</p>
        <div className="asv-hero-divider">
          <span>{hero.dividerText}</span>
        </div>
      </header>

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

      <main>
        <article className="asv-section" aria-labelledby="our-story-heading">
          <p className="asv-section-label">{o.story?.sectionLabel ?? "Our Story"}</p>
          <h2 id="our-story-heading">{o.story?.heading ?? "Where It All Began"}</h2>
          {storyParagraphsHtml && storyParagraphsHtml.length > 0
            ? storyParagraphsHtml.map((html, i) => (
                <div key={i} dangerouslySetInnerHTML={{ __html: html }} />
              ))
            : storyDefaultJsx}

          <div className="asv-photo-feature">
            <img src={mediaUrl(featureMain.url)} alt={featureMain.alt} loading="lazy" />
            <div className="asv-photo-feature-side">
              <img src={mediaUrl(featureSideA.url)} alt={featureSideA.alt} loading="lazy" />
              <img src={mediaUrl(featureSideB.url)} alt={featureSideB.alt} loading="lazy" />
            </div>
          </div>

          <div className="asv-store-photo-row">
            {(storeCards as { caption: string; image: { url: string; alt: string } }[]).map((c, i) => (
              <div className="asv-photo-card" key={`${c.caption}-${i}`}>
                <img src={mediaUrl(c.image.url)} alt={c.image.alt} loading="lazy" />
                <div className="asv-photo-caption">{c.caption}</div>
              </div>
            ))}
          </div>
        </article>

        <div className="asv-ornament" aria-hidden>
          · · ·
        </div>

        <section className="asv-section" aria-labelledby="journey-heading">
          <p className="asv-section-label">{journey.sectionLabel}</p>
          <h2 id="journey-heading">{journey.heading}</h2>

          <nav className="asv-timeline" aria-label="Company milestones">
            {(journey.timeline as { yearLabel: string; title: string; body: string }[]).map((it, idx) => (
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
            {(journey.gallery as { caption: string; image: { url: string; alt: string } }[]).map(
              (slot, idx) => (
                <div className="asv-photo-card" key={`${slot.caption}-${idx}`}>
                  <img
                    src={mediaUrl(slot.image.url)}
                    alt={slot.image.alt}
                    loading="lazy"
                    style={{ height: 240, objectFit: "cover" }}
                  />
                  <div className="asv-photo-caption">{slot.caption}</div>
                </div>
              )
            )}
          </div>
        </section>

        <section className="asv-resilience-block" aria-labelledby="resilience-heading">
          <div className="asv-resilience-inner">
            <p className="asv-section-label">{resilience.sectionLabel}</p>
            <h2 id="resilience-heading">{resilience.heading}</h2>

            <p>
              On{" "}
              <strong style={{ color: "rgba(255,255,255,0.85)" }}>
                2 February 2022 (Magh 19, 2078 B.S.)
              </strong>
              , SB Vision faced the most painful chapter in its history. In a premeditated act of betrayal,
              former relatives broke into our store and carried out a carefully planned robbery. They took
              nearly{" "}
              <strong style={{ color: "rgba(255,255,255,0.85)" }}>NPR 4 million</strong> in goods and cash —
              but more painfully, they attempted to steal something money cannot buy: the trust we had spent
              three decades building.
            </p>

            <div className="asv-pullquote">
              <p>{resilience.pullquote}</p>
            </div>

            <p>
              In the weeks that followed, our customers showed us who we truly were. Messages of support poured
              in. Familiar faces walked through our door not to shop, but simply to stand beside us. That
              community — our community — is the reason SB Vision is still here today, stronger and more
              committed than ever.
            </p>

            <p>
              On <strong style={{ color: "rgba(255,255,255,0.85)" }}>Magh 19, 2079 B.S.</strong> — exactly one
              year after that painful night — we organized a heartfelt{" "}
              <strong style={{ color: "rgba(255,255,255,0.85)" }}>
                Thanksgiving &amp; Token of Love Distribution
              </strong>{" "}
              to express our deepest gratitude to every person who held us up. We called it <em>Thief Day</em>:
              a reminder that what was meant to break us only made us more determined.
            </p>

            <p>
              This chapter remains a part of our identity. It taught us the irreplaceable value of honesty,
              transparency, and genuine human connection — values that now guide every product we stock,
              every delivery we send, and every promise we make.
            </p>

            <div className="asv-thanksgiving-badge">{resilience.badgeLabel}</div>

            <div className="asv-thanksgiving-grid" style={{ marginTop: 36 }}>
              {resilience.grid.map((photo, idx) => (
                <div className="asv-photo-card" key={`${photo.url}-${idx}`}>
                  <img src={mediaUrl(photo.url)} alt={photo.alt} loading="lazy" />
                </div>
              ))}
            </div>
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
          </div>
        </section>

        <section className="asv-section" aria-labelledby="why-heading">
          <p className="asv-section-label">{o.why?.sectionLabel ?? "Why SB Vision"}</p>
          <h2 id="why-heading">{o.why?.heading ?? "What Sets Us Apart"}</h2>
          <p>
            {o.why?.intro ??
              "We have earned Best Seller Awards from multiple brands. But the recognition we are most proud of comes from the thousands of customers who return to us — not because we are the largest, but because we are the most trustworthy."}
          </p>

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

        <section className="asv-section" aria-labelledby="customers-heading" style={{ paddingBottom: 40 }}>
          <p className="asv-section-label">{o.community?.sectionLabel ?? "Our Community"}</p>
          <h2 id="customers-heading">{o.community?.heading ?? "The Faces Behind Our Story"}</h2>
          <p>
            {o.community?.intro ??
              "Every smile at our counter is a reminder of why we do what we do. These are the people who stood by us, trusted us, and made SB Vision what it is today."}
          </p>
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

        <section className="asv-promise-block" aria-labelledby="promise-heading">
          <div className="asv-promise-inner">
            <p className="asv-section-label">
              {o.promise?.sectionLabel ?? "Our Vision & Mission"}
            </p>
            <em className="asv-promise-motto">
              {o.promise?.motto ?? '"Good people should get good services."'}
            </em>
            <h2 id="promise-heading">{o.promise?.heading ?? "Our Promise for the Future"}</h2>
            {promiseFromCms
              ? promiseFromCms.map((text, idx) => (
                  <div
                    key={`${idx}-${text.slice(0, 40)}`}
                    style={idx === 1 ? { marginTop: 16 } : undefined}
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(String(text ?? "")) }}
                  />
                ))
              : (
                  <>
                    <p>
                      As a father-son team, we remain fully committed to growing SB Vision into Nepal&apos;s most
                      reliable destination for mobile accessories — both in-store and online at{" "}
                      <strong>sbvision.com.np</strong>. We launched nationwide on Baisakh 1, 2083 (14 April 2026)
                      with one clear goal: to bring the same honest, personal service we are known for in Kathmandu
                      to every household across the country.
                    </p>
                    <p style={{ marginTop: 16 }}>
                      We will keep expanding our product range, improving delivery speed, and upholding the values
                      of honesty, quality, and customer care that our family business has stood for over 35 years.
                      The journey is far from over — and we are grateful you are part of it.
                    </p>
                  </>
                )}
          </div>
        </section>

        <section className="asv-cta-block" aria-labelledby="cta-heading">
          <h2 id="cta-heading">{cta.heading}</h2>
          <p>{cta.text}</p>
          <Link href={cta.buttonHref} className="asv-cta-btn">
            {cta.buttonLabel}
          </Link>
        </section>
      </main>
    </>
  );
}
