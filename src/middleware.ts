import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/v1/admin");
  const isUserApi = pathname.startsWith("/api/v1/user");

  const isProtected = isAdminRoute || isAdminApi || isUserApi;
  if (!isProtected) return NextResponse.next();

  // Detect HTTPS from the incoming request (works behind nginx reverse proxy).
  const proto = req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "");
  const secureCookie = proto === "https";
  const cookieName = secureCookie
    ? "__Secure-next-auth.session-token"
    : "next-auth.session-token";

  const token = await getToken({ req, secret, cookieName });

  if (!token) {
    // Not signed in → redirect to signin
    const signInUrl = new URL("/signin", req.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Signed in but not admin/staff → redirect to homepage
  if ((isAdminRoute || isAdminApi) && token.role !== "admin" && token.role !== "staff") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/v1/admin/:path*",
    "/api/v1/user/:path*",
  ],
};
    "/api/v1/user/:path*",
  ],
};
