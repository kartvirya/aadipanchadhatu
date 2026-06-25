import type { PrismaClient } from "@prisma/client";
import type { AboutOverrides } from "./about-overrides";
import { safeCmsLoad } from "./safe-cms-load";

const ABOUT_IDENTIFIER = "about_page";

async function loadFromDatabase(prisma: PrismaClient): Promise<AboutOverrides> {
  const row = await prisma.contentBlock.findFirst({
    where: { identifier: ABOUT_IDENTIFIER, isActive: true },
    select: { content: true },
  });
  const raw = row?.content;
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const o = raw as Record<string, unknown>;
    const patch =
      typeof o.about === "object" && o.about !== null && !Array.isArray(o.about)
        ? o.about
        : typeof o.overrides === "object" &&
            o.overrides !== null &&
            !Array.isArray(o.overrides)
          ? o.overrides
          : raw;
    if (patch && typeof patch === "object" && !Array.isArray(patch)) {
      return patch as AboutOverrides;
    }
  }
  return {};
}

export async function loadAboutOverrides(prisma: PrismaClient): Promise<AboutOverrides> {
  return safeCmsLoad(loadFromDatabase, prisma, {});
}
