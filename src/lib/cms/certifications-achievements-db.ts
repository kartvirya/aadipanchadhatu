import type { PrismaClient } from "@prisma/client";
import type { CertificationsAchievementsContent } from "./certifications-achievements";

const IDENTIFIER = "certifications_achievements_page";

export async function loadCertificationsAchievementsContent(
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

