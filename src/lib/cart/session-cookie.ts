import type { NextRequest } from "next/server";

/**
 * Set Secure on cart cookies only when the request is actually HTTPS (or the
 * proxy says x-forwarded-proto=https). Using NODE_ENV === "production" alone
 * breaks `next start` on http://localhost — browsers drop Secure cookies over HTTP,
 * so cart-session-id is never stored and the following GET/sync sees an empty cart.
 */
export function isCartSessionCookieSecure(request: NextRequest): boolean {
  const forwarded = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  if (forwarded === "https") return true;
  if (forwarded === "http") return false;
  return request.nextUrl.protocol === "https:";
}

export function cartSessionCookieOptions(
  request: NextRequest,
  maxAgeSeconds: number
) {
  return {
    httpOnly: true,
    secure: isCartSessionCookieSecure(request),
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
