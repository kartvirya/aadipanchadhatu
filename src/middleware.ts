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

  // Try both secure and non-secure cookie names (handles HTTP/HTTPS and proxy variations)
  let token = await getToken({ req, secret, cookieName: "__Secure-next-auth.session-token" });
  if (!token) {
    token = await getToken({ req, secret, cookieName: "next-auth.session-token" });
  }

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
