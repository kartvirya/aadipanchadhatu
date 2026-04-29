import Link from "next/link";

const img = (name: string) => `/images/about/${name}`;

export default function AboutSbvisionContent() {
  return (
    <>
      <header className="asv-hero" role="banner">
        <p className="asv-hero-eyebrow">Est. 1991 · Bishalnagar, Kathmandu, Nepal</p>
        <h1>
          A Family Legacy Built on <em>Trust & Resilience</em>
        </h1>
        <p className="asv-hero-tagline">
          From a single repair bench to Nepal&apos;s most trusted mobile accessories destination — over 35
          years of honest service.
        </p>
        <div className="asv-hero-divider">
          <span>The SB Vision Story</span>
        </div>
      </header>

      <section aria-label="Key milestones" className="asv-stats-bar">
        <div className="asv-stats-inner">
          <div className="asv-stat-item">
            <strong>35+</strong>
            <span>Years of Service</span>
          </div>
          <div className="asv-stat-item">
            <strong>2</strong>
            <span>Stores in Kathmandu</span>
          </div>
          <div className="asv-stat-item">
            <strong>1000s</strong>
            <span>Loyal Customers</span>
          </div>
          <div className="asv-stat-item">
            <strong>100%</strong>
            <span>Genuine Products</span>
          </div>
          <div className="asv-stat-item">
            <strong>2026</strong>
            <span>Nationwide Online</span>
          </div>
        </div>
      </section>

      <main>
        <article className="asv-section" aria-labelledby="our-story-heading">
          <p className="asv-section-label">Our Story</p>
          <h2 id="our-story-heading">Where It All Began</h2>
          <p>
            SB Vision was founded in <strong>2048 B.S. (1991 A.D.)</strong> by <strong>Mr. Suraj Basnet</strong>{" "}
            in the heart of Bishalnagar, Kathmandu. What began as a modest electronics repair workshop —
            servicing televisions, radios, cassette players, and telephones for the local community — was
            built on a single, unshakeable promise: honest service at a fair price.
          </p>
          <p>
            In <strong>2006</strong>, Mr. Suraj&apos;s son, <strong>Mr. Sujan Basnet</strong>, joined as
            Co-Founder after completing his education and gaining professional training in mobile technology.
            Father and son stood side by side behind the same counter, day after day, expanding into mobile
            phone repair and sales while deepening the trust that generations of Kathmandu families had
            placed in them.
          </p>
          <p>
            By <strong>2015</strong>, demand had grown enough to open a second location — dedicated entirely to
            mobile accessories, repairs, and electronic gadgets. Today, this father-son partnership
            continues to serve thousands of loyal customers across Nepal with the same passion and integrity
            that defined day one.
          </p>

          <div className="asv-photo-feature">
            <img
              src={img("unnamed__12_.webp")}
              alt="Suraj Electronics Center – the original store at Bishalnagar, Kathmandu"
              loading="lazy"
            />
            <div className="asv-photo-feature-side">
              <img
                src={img("unnamed__11_.webp")}
                alt="SB Vision store exterior – Mobile Repair & Accessories, Bishalnagar"
                loading="lazy"
              />
              <img src={img("unnamed__13_.webp")} alt="Customers being served at the SB Vision store" loading="lazy" />
            </div>
          </div>

          <div className="asv-store-photo-row">
            <div className="asv-photo-card">
              <img src={img("unnamed__5_.webp")} alt="SB Vision store interior showing full product range" loading="lazy" />
              <div className="asv-photo-caption">Our store — stocked with 1000s of genuine accessories</div>
            </div>
            <div className="asv-photo-card">
              <img
                src={img("unnamed__6_.webp")}
                alt="SB Vision product shelves – phone covers, earphones, chargers"
                loading="lazy"
              />
              <div className="asv-photo-caption">Every accessory your phone needs, under one roof</div>
            </div>
            <div className="asv-photo-card">
              <img src={img("unnamed__9_.webp")} alt="SB Vision branded counter with computer system" loading="lazy" />
              <div className="asv-photo-caption">The SB Vision counter — serving Kathmandu every day</div>
            </div>
          </div>
        </article>

        <div className="asv-ornament" aria-hidden>
          · · ·
        </div>

        <section className="asv-section" aria-labelledby="journey-heading">
          <p className="asv-section-label">Our Journey</p>
          <h2 id="journey-heading">Three Decades of Growth</h2>

          <nav className="asv-timeline" aria-label="Company milestones">
            <div className="asv-tl-item">
              <div className="asv-tl-dot">
                <span>•</span>
              </div>
              <div className="asv-tl-content">
                <p className="asv-tl-year">1991 · 2048 B.S.</p>
                <h3>Founded in Bishalnagar</h3>
                <p>
                  Mr. Suraj Basnet opens a small electronics repair shop, servicing TVs, radios, cassette
                  players, and telephones for the Kathmandu community.
                </p>
              </div>
            </div>

            <div className="asv-tl-item">
              <div className="asv-tl-dot">
                <span>•</span>
              </div>
              <div className="asv-tl-content">
                <p className="asv-tl-year">2006</p>
                <h3>A Son Joins the Mission</h3>
                <p>
                  Mr. Sujan Basnet becomes Co-Founder, bringing fresh expertise in mobile technology. The
                  business expands into mobile phone repair and retail sales.
                </p>
              </div>
            </div>

            <div className="asv-tl-item">
              <div className="asv-tl-dot">
                <span>•</span>
              </div>
              <div className="asv-tl-content">
                <p className="asv-tl-year">2015</p>
                <h3>Second Store Opens</h3>
                <p>
                  Growing customer demand leads to a dedicated second outlet for mobile accessories, repairs,
                  and electronic gadgets — doubling the family&apos;s reach in Kathmandu.
                </p>
              </div>
            </div>

            <div className="asv-tl-item">
              <div className="asv-tl-dot">
                <span>•</span>
              </div>
              <div className="asv-tl-content">
                <p className="asv-tl-year">2022</p>
                <h3>Tested — And Unbroken</h3>
                <p>
                  A devastating robbery shakes the business to its core. Goods and cash worth nearly NPR 4
                  million are stolen. Yet with the support of loyal customers and their family bond, the
                  Basnets refuse to give up.
                </p>
              </div>
            </div>

            <div className="asv-tl-item">
              <div className="asv-tl-dot">
                <span>•</span>
              </div>
              <div className="asv-tl-content">
                <p className="asv-tl-year">2023 · Magh 19, 2079</p>
                <h3>Thanksgiving — &quot;Thief Day&quot;</h3>
                <p>
                  Exactly one year after the robbery, SB Vision hosts a special Thanksgiving and appreciation
                  event to honour every customer and well-wisher who stood by them through their darkest
                  chapter.
                </p>
              </div>
            </div>

            <div className="asv-tl-item">
              <div className="asv-tl-dot">
                <span>•</span>
              </div>
              <div className="asv-tl-content">
                <p className="asv-tl-year">April 14, 2026 · Baisakh 1, 2083</p>
                <h3>sbvision.com.np Goes Live</h3>
                <p>
                  SB Vision launches its nationwide e-commerce platform, bringing genuine mobile accessories
                  with fast delivery and trusted after-sales support to every corner of Nepal.
                </p>
              </div>
            </div>
          </nav>

          <div className="asv-photo-grid-2" style={{ marginTop: 40 }}>
            <div className="asv-photo-card">
              <img
                src={img("unnamed__3_.webp")}
                alt="SB Vision staff with happy customers showing their new phones"
                loading="lazy"
                style={{ height: 240, objectFit: "cover" }}
              />
              <div className="asv-photo-caption">Happy customers — the heart of everything we do</div>
            </div>
            <div className="asv-photo-card">
              <img
                src={img("unnamed__4_.webp")}
                alt="SB Vision team serving customers at the store counter"
                loading="lazy"
                style={{ height: 240, objectFit: "cover" }}
              />
              <div className="asv-photo-caption">Our team, always ready to help</div>
            </div>
          </div>
        </section>

        <section className="asv-resilience-block" aria-labelledby="resilience-heading">
          <div className="asv-resilience-inner">
            <p className="asv-section-label">Our Strength</p>
            <h2 id="resilience-heading">When the Worst Happened, We Chose to Rise</h2>

            <p>
              On <strong style={{ color: "rgba(255,255,255,0.85)" }}>2 February 2022 (Magh 19, 2078 B.S.)</strong>
              , SB Vision faced the most painful chapter in its history. In a premeditated act of betrayal,
              former relatives broke into our store and carried out a carefully planned robbery. They took
              nearly <strong style={{ color: "rgba(255,255,255,0.85)" }}>NPR 4 million</strong> in goods and
              cash — but more painfully, they attempted to steal something money cannot buy: the trust we had
              spent three decades building.
            </p>

            <div className="asv-pullquote">
              <p>&quot;They took our goods. They could not take our spirit.&quot;</p>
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
              transparency, and genuine human connection — values that now guide every product we stock, every
              delivery we send, and every promise we make.
            </p>

            <div className="asv-thanksgiving-badge">♥ Magh 19, 2079 B.S. — Annual Thanksgiving Celebration</div>

            <div className="asv-thanksgiving-grid" style={{ marginTop: 36 }}>
              {(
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
              ).map(([file, alt]) => (
                <div key={file} className="asv-photo-card">
                  <img src={img(file)} alt={alt} loading="lazy" />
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
              Magh 19, 2079 B.S. — Token of Love distribution ceremony honouring our loyal customers &amp;
              supporters
            </p>
          </div>
        </section>

        <section className="asv-section" aria-labelledby="why-heading">
          <p className="asv-section-label">Why SB Vision</p>
          <h2 id="why-heading">What Sets Us Apart</h2>
          <p>
            We have earned Best Seller Awards from multiple brands. But the recognition we are most proud of
            comes from the thousands of customers who return to us — not because we are the largest, but
            because we are the most trustworthy.
          </p>

          <div className="asv-why-grid" role="list">
            <div className="asv-why-card" role="listitem">
              <div className="asv-why-icon" aria-hidden>
                <svg viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12l2 2 4-4" />
                  <circle cx="12" cy="12" r="10" />
                </svg>
              </div>
              <h3>100% Genuine Products</h3>
              <p>
                Every item we sell — from phone covers to chargers — is thoroughly vetted. We stock no
                duplicates, no compromised quality. Your device deserves better.
              </p>
            </div>

            <div className="asv-why-card" role="listitem">
              <div className="asv-why-icon" aria-hidden>
                <svg viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <h3>Affordable, Fair Prices</h3>
              <p>
                Quality should not cost a fortune. We offer competitive prices with regular customer-friendly
                offers — because we believe good service is for everyone.
              </p>
            </div>

            <div className="asv-why-card" role="listitem">
              <div className="asv-why-icon" aria-hidden>
                <svg viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                  <line x1="12" y1="2" x2="12" y2="12" />
                </svg>
              </div>
              <h3>Strong After-Sales Support</h3>
              <p>
                The relationship does not end at checkout. We back most products with warranty and dedicated
                after-sales support, because your satisfaction is our real measure of success.
              </p>
            </div>

            <div className="asv-why-card" role="listitem">
              <div className="asv-why-icon" aria-hidden>
                <svg viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <h3>35+ Years of Expertise</h3>
              <p>
                Every team member carries forward decades of hands-on knowledge in mobile technology, repair,
                and customer care. You are in experienced hands.
              </p>
            </div>

            <div className="asv-why-card" role="listitem">
              <div className="asv-why-icon" aria-hidden>
                <svg viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="3" width="15" height="13" rx="2" />
                  <path d="M16 8h5l2 4v3h-7V8z" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
              </div>
              <h3>Nationwide Delivery</h3>
              <p>
                We partner with trusted logistics providers to deliver anywhere in Nepal — reliably, quickly,
                and with full care for your order.
              </p>
            </div>

            <div className="asv-why-card" role="listitem">
              <div className="asv-why-icon" aria-hidden>
                <svg viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
              </div>
              <h3>Secure Payment Options</h3>
              <p>
                Shop with confidence using Cash on Delivery (COD), eSewa, Khalti, IME Pay, or direct bank
                transfer — whichever is most convenient for you.
              </p>
            </div>
          </div>
        </section>

        <section className="asv-section" aria-labelledby="customers-heading" style={{ paddingBottom: 40 }}>
          <p className="asv-section-label">Our Community</p>
          <h2 id="customers-heading">The Faces Behind Our Story</h2>
          <p>
            Every smile at our counter is a reminder of why we do what we do. These are the people who stood
            by us, trusted us, and made SB Vision what it is today.
          </p>
          <div className="asv-photo-grid-3" style={{ marginTop: 28 }}>
            <div className="asv-photo-card">
              <img
                src={img("unnamed.webp")}
                alt="SB Vision staff member assisting a customer outside the store"
                loading="lazy"
                style={{ height: 220, objectFit: "cover" }}
              />
            </div>
            <div className="asv-photo-card">
              <img
                src={img("WhatsApp_Image_2022-05-28_at_7_32_49_AM__2_.webp")}
                alt="Young customers with their new phones at SB Vision store"
                loading="lazy"
                style={{ height: 220, objectFit: "cover" }}
              />
            </div>
            <div className="asv-photo-card">
              <img
                src={img("unnamed__11_.webp")}
                alt="SB Vision store front – Mobile Repair & Accessories"
                loading="lazy"
                style={{ height: 220, objectFit: "cover" }}
              />
            </div>
          </div>
        </section>

        <section className="asv-promise-block" aria-labelledby="promise-heading">
          <div className="asv-promise-inner">
            <p className="asv-section-label">Our Vision &amp; Mission</p>
            <em className="asv-promise-motto">&quot;Good people should get good services.&quot;</em>
            <h2 id="promise-heading">Our Promise for the Future</h2>
            <p>
              As a father-son team, we remain fully committed to growing SB Vision into Nepal&apos;s most
              reliable destination for mobile accessories — both in-store and online at{" "}
              <strong>sbvision.com.np</strong>. We launched nationwide on Baisakh 1, 2083 (14 April 2026) with
              one clear goal: to bring the same honest, personal service we are known for in Kathmandu to every
              household across the country.
            </p>
            <p style={{ marginTop: 16 }}>
              We will keep expanding our product range, improving delivery speed, and upholding the values of
              honesty, quality, and customer care that our family business has stood for over 35 years. The
              journey is far from over — and we are grateful you are part of it.
            </p>
          </div>
        </section>

        <section className="asv-cta-block" aria-labelledby="cta-heading">
          <h2 id="cta-heading">Ready to Experience the SB Vision Difference?</h2>
          <p>Genuine products. Fast delivery. Trusted by thousands across Nepal.</p>
          <Link href="/shop-with-sidebar" className="asv-cta-btn">
            Shop Mobile Accessories
          </Link>
        </section>
      </main>
    </>
  );
}
