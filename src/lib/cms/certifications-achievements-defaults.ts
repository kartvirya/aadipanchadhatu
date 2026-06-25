import type { CertificationsAchievementsContent } from "./certifications-achievements";

export const DEFAULT_CERTIFICATIONS_ACHIEVEMENTS_CONTENT: CertificationsAchievementsContent =
  {
    hero: {
      eyebrow: "Craftsmanship & Trust",
      title: "Certifications & Achievements",
      tagline:
        "Aadi Panchadhatu Collection is committed to authentic five-metal craftsmanship, ethical sourcing, and the traditions that make Nepali jewelry sacred.",
    },
    contentSections: [
      {
        id: "intro",
        type: "text",
        data: {
          text: `<p>Every Panchadhatu piece we offer is rooted in centuries of Nepali metallurgical tradition — where gold, silver, copper, brass, and iron are fused not only for beauty, but for spiritual balance and cultural continuity.</p>
<p>Our certifications and milestones reflect our dedication to quality materials, skilled artisans, and transparent business practices.</p>`,
        },
      },
    ],
    certificates: [],
    achievements: [
      {
        year: "Ongoing",
        title: "Authentic Panchadhatu Craftsmanship",
        description:
          "Handcrafted ornaments using traditional five-metal alloy techniques passed down through Nepali artisan lineages.",
      },
      {
        year: "Quality",
        title: "Material Integrity Standards",
        description:
          "Each piece is inspected for metal composition, finish quality, and durability before it reaches our customers.",
      },
      {
        year: "Community",
        title: "Supporting Local Artisans",
        description:
          "We work directly with skilled craftspeople across Nepal, preserving heritage techniques while creating sustainable livelihoods.",
      },
      {
        year: "Service",
        title: "Trusted by Customers Nationwide",
        description:
          "Serving customers across Nepal with secure payments, reliable delivery, and dedicated after-sales support.",
      },
    ],
  };
