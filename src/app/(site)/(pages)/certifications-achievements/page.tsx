export const dynamic = "force-dynamic";

import Breadcrumb from "@/components/Common/Breadcrumb";
import CertificationsAchievementsContent from "@/components/Certifications/CertificationsAchievementsContent";
import { loadCertificationsAchievementsContent } from "@/lib/cms/certifications-achievements-db";
import { prisma } from "@/lib/db/client";
import { pageDescriptions } from "@/lib/site-metadata";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Certifications & Achievements",
  description:
    pageDescriptions.certificationsAchievements ||
    "View SB Vision certifications, recognitions, and key achievements over the years.",
};

export default async function CertificationsAchievementsPage() {
  const content = await loadCertificationsAchievementsContent(prisma);

  return (
    <main>
      <Breadcrumb title="Certifications & Achievements" pages={["certifications & achievements"]} />
      <CertificationsAchievementsContent content={content} />
    </main>
  );
}

