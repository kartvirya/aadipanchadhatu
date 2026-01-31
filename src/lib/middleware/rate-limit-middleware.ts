import { NextRequest, NextResponse } from "next/server";
import { rateLimit, getRateLimitIdentifier } from "@/lib/utils/rate-limit";

export function withRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>,
  options?: { windowMs?: number; maxRequests?: number }
) {
  return async (request: NextRequest) => {
    const identifier = getRateLimitIdentifier(request);
    const result = rateLimit(identifier, {
      windowMs: options?.windowMs || 60000,
      maxRequests: options?.maxRequests || 100,
    });

    if (!result.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": String(options?.maxRequests || 100),
            "X-RateLimit-Remaining": String(result.remaining),
            "X-RateLimit-Reset": String(result.resetTime),
            "Retry-After": String(Math.ceil((result.resetTime - Date.now()) / 1000)),
          },
        }
      );
    }

    const response = await handler(request);

    // Add rate limit headers
    response.headers.set("X-RateLimit-Limit", String(options?.maxRequests || 100));
    response.headers.set("X-RateLimit-Remaining", String(result.remaining));
    response.headers.set("X-RateLimit-Reset", String(result.resetTime));

    return response;
  };
}
