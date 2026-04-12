import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { sendTransactionalEmail } from "@/lib/email/mailer";
import { z } from "zod";
import { requireAdminJson } from "@/lib/auth/admin-api";

const replySchema = z.object({
  message: z.string().min(3, "Reply message is too short"),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminJson();
  if (auth.ok === false) return auth.response;

  try {
    const { id } = await params;
    const body = await request.json();
    const validated = replySchema.parse(body);

    const contact = await prisma.contact.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, subject: true },
    });

    if (!contact) {
      return NextResponse.json({ success: false, message: "Contact not found" }, { status: 404 });
    }

    const subject = `Re: ${contact.subject || "Your inquiry"}`;
    const text = `Hello ${contact.name},\n\n${validated.message}\n\nBest regards,\nSupport Team`;

    await sendTransactionalEmail({
      to: contact.email,
      subject,
      text,
    });

    await prisma.contact.update({
      where: { id: contact.id },
      data: { status: "read" },
    });

    return NextResponse.json({
      success: true,
      message: "Reply sent successfully",
    });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return NextResponse.json(
        { success: false, message: "Validation error", errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: error?.message || "Failed to send reply" },
      { status: 500 }
    );
  }
}
