import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from "@/lib/utils/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { z } from "zod";

const updateSettingSchema = z.object({
  value: z.string().min(1, "Value is required"),
  type: z.enum(["text", "number", "boolean", "json", "url", "email"]).optional(),
  group: z.string().optional(),
  isPublic: z.boolean().optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "admin") {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const validatedData = updateSettingSchema.parse(body);

    const setting = await prisma.siteSetting.update({
      where: { id },
      data: validatedData,
    });

    return NextResponse.json(
      successResponse({ setting, message: "Setting updated successfully" })
    );
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json(errorResponse("Setting not found"), { status: 404 });
    }
    return NextResponse.json(
      errorResponse(error.message || "Failed to update setting"),
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "admin") {
      return NextResponse.json(unauthorizedResponse(), { status: 401 });
    }

    const { id } = await params;

    await prisma.siteSetting.delete({
      where: { id },
    });

    return NextResponse.json(
      successResponse({ message: "Setting deleted successfully" })
    );
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json(errorResponse("Setting not found"), { status: 404 });
    }
    return NextResponse.json(
      errorResponse(error.message || "Failed to delete setting"),
      { status: 500 }
    );
  }
}
