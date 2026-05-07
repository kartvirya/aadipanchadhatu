export type RichSection = {
  id: string;
  type: "text" | "image" | "gallery" | "video" | "code" | "quote";
  data: {
    text?: string;
    imageUrl?: string;
    imageAlt?: string;
    gallery?: Array<{ url: string; alt?: string }>;
    videoUrl?: string;
    videoTitle?: string;
    code?: string;
    codeLanguage?: string;
    quote?: string;
    quoteAuthor?: string;
  };
};

export type CertificateItem = {
  title: string;
  caption?: string;
  imageUrl: string;
  imageAlt?: string;
};

export type AchievementItem = {
  year?: string;
  title: string;
  description?: string;
  imageUrl?: string;
  imageAlt?: string;
};

export type CertificationsAchievementsContent = {
  hero?: {
    eyebrow?: string;
    title?: string;
    tagline?: string;
  };
  contentSections?: RichSection[];
  certificates?: CertificateItem[];
  achievements?: AchievementItem[];
};

