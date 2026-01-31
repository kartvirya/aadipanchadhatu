import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { updateUserSchema } from "@/lib/validations/user.schema";
import { getUserById, updateUser, deleteUser } from "@/lib/services/user.service";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const { id } = await Promise.resolve(params);
    const user = await getUserById(id);

    if (!user) {
      return notFoundResponse("User not found");
    }

    return successResponse(user);
  } catch (error: any) {
    console.error("Error fetching user:", error);
    return errorResponse(error.message || "Failed to fetch user", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const { id } = await Promise.resolve(params);
    const body = await request.json();
    const validatedData = updateUserSchema.parse(body);

    const user = await updateUser(id, validatedData);

    return successResponse(user, "User updated successfully");
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Error updating user:", error);
    return errorResponse(error.message || "Failed to update user", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const { id } = await Promise.resolve(params);
    await deleteUser(id);

    return successResponse(null, "User deleted successfully");
  } catch (error: any) {
    console.error("Error deleting user:", error);
    return errorResponse(error.message || "Failed to delete user", 500);
  }
}
