/** Partial CMS payload for the About page (ContentBlock identifier: `about_page`). */

export type AboutImage = { url: string; alt: string };

export type AboutOverrides = {
  hero?: Partial<{
    eyebrow: string;
    /** Text before italic emphasis */
    titleLead: string;
    /** Italic phrase inside hero title */
    titleEmphasis: string;
    tagline: string;
    dividerText: string;
  }>;
  stats?: { value: string; label: string }[];
  story?: Partial<{
    sectionLabel: string;
    heading: string;
    /** Sanitized HTML fragments (typically wrapped in `<p>`). Omit to use baked-in storefront copy. */
    paragraphs: string[];
    /** Three-photo feature row layout */
    featureMain?: AboutImage;
    featureSideA?: AboutImage;
    featureSideB?: AboutImage;
    /** Store showcase row — three cards */
    storeCards?: ({ image: AboutImage } & { caption: string })[];
  }>;
  journey?: Partial<{
    sectionLabel: string;
    heading: string;
    timeline: { yearLabel: string; title: string; body: string }[];
    gallery?: ({ image: AboutImage } & { caption: string })[];
  }>;
  resilience?: Partial<{
    sectionLabel: string;
    heading: string;
    paragraphs: string[];
    pullquote: string;
    badgeLabel: string;
    thanksgivingCaption: string;
    thanksgivingGrid?: AboutImage[];
  }>;
  why?: Partial<{
    sectionLabel: string;
    heading: string;
    intro: string;
    cards?: { icon: AboutWhyIconKey; title: string; body: string }[];
  }>;
  community?: Partial<{
    sectionLabel: string;
    heading: string;
    intro: string;
    photos?: AboutImage[];
  }>;
  promise?: Partial<{
    sectionLabel: string;
    motto: string;
    heading: string;
    paragraphs: string[];
  }>;
  cta?: Partial<{
    heading: string;
    text: string;
    buttonLabel: string;
    buttonHref: string;
  }>;
};

export type AboutWhyIconKey =
  | "check"
  | "layers"
  | "arc"
  | "clock"
  | "truck"
  | "shield";
