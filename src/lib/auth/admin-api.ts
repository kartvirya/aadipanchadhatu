import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth/config";

export type AdminAuthResult =
  | {
      ok: true;
      user: { id: string; email?: string | null; role: string };
    }
  | {
      ok: false;
      response: NextResponse;
    };

/**
 * Admin/staff check for Route Handlers (returns JSON, never redirects).
 * Use for APIs not covered by middleware or to fail with 401/403 instead of an HTML redirect.
 */
export async function requireAdminJson(): Promise<AdminAuthResult> {
  let session;
  try {
    session = await getServerSession(authOptions);
  } catch (e) {
    console.error("requireAdminJson: getServerSession failed", e);
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, message: "Session unavailable" },
        { status: 503 }
      ),
    } as const;
  }
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      ),
    } as const;
  }
  const role = session.user.role;
  if (role !== "admin" && role !== "staff") {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      ),
    } as const;
  }
  return {
    ok: true,
    user: {
      id: session.user.id,
      email: session.user.email,
      role: role as string,
    },
  } as const;
}
