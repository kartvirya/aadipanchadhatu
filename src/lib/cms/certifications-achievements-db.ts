import type { PrismaClient } from "@prisma/client";
import type { CertificationsAchievementsContent } from "./certifications-achievements";
import { DEFAULT_CERTIFICATIONS_ACHIEVEMENTS_CONTENT } from "./certifications-achievements-defaults";
import { safeCmsLoad } from "./safe-cms-load";

const IDENTIFIER = "certifications_achievements_page";

async function loadFromDatabase(
  prisma: PrismaClient
): Promise<CertificationsAchievementsContent> {
  const row = await prisma.contentBlock.findFirst({
    where: { identifier: IDENTIFIER, isActive: true },
    select: { content: true },
  });

  const raw = row?.content;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};

  const obj = raw as Record<string, unknown>;

  if (
    typeof obj.certificationsAchievements === "object" &&
    obj.certificationsAchievements !== null &&
    !Array.isArray(obj.certificationsAchievements)
  ) {
    return obj.certificationsAchievements as CertificationsAchievementsContent;
  }

  if (
    typeof obj.certifications === "object" &&
    obj.certifications !== null &&
    !Array.isArray(obj.certifications)
  ) {
    return obj.certifications as CertificationsAchievementsContent;
  }

  return raw as CertificationsAchievementsContent;
}

function mergeWithDefaults(
  fromDb: CertificationsAchievementsContent
): CertificationsAchievementsContent {
  const defaults = DEFAULT_CERTIFICATIONS_ACHIEVEMENTS_CONTENT;
  const hasHero = Boolean(fromDb.hero?.title || fromDb.hero?.tagline);
  const hasAchievements = (fromDb.achievements?.length ?? 0) > 0;
  const hasCertificates = (fromDb.certificates?.length ?? 0) > 0;
  const hasSections = (fromDb.contentSections?.length ?? 0) > 0;

  if (!hasHero && !hasAchievements && !hasCertificates && !hasSections) {
    return defaults;
  }

  return {
    hero: { ...defaults.hero, ...fromDb.hero },
    contentSections: hasSections ? fromDb.contentSections : defaults.contentSections,
    certificates: hasCertificates ? fromDb.certificates : defaults.certificates,
    achievements: hasAchievements ? fromDb.achievements : defaults.achievements,
  };
}

export async function loadCertificationsAchievementsContent(
  prisma: PrismaClient
): Promise<CertificationsAchievementsContent> {
  const loaded = await safeCmsLoad(loadFromDatabase, prisma, {});
  return mergeWithDefaults(loaded);
}
