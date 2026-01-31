import { NextRequest, NextResponse } from "next/server";
import { successResponse } from "@/lib/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    // NextAuth handles session invalidation automatically
    // This endpoint is for any additional cleanup or logging
    
    return successResponse({
      message: "Logged out successfully.",
    });
  } catch (error: any) {
    console.error("Logout error:", error);
    
    // Even if there's an error, return success for logout
    return successResponse({
      message: "Logged out successfully.",
    });
  }
}
