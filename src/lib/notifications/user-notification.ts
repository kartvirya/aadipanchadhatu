import { prisma } from "@/lib/db/client";

export async function notifyUser(
  userId: string,
  payload: { title: string; message: string; type?: string; link?: string }
) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        title: payload.title,
        message: payload.message,
        type: payload.type ?? "system",
        link: payload.link ?? null,
      },
    });
  } catch (e) {
    console.error("[notifyUser]", e);
  }
}
