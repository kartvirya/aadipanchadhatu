import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * NextAuth's getToken() picks the session cookie name from NEXTAUTH_URL (https →
 * __Secure-next-auth.session-token). In Edge middleware that env is often missing
 * at build time on Railway, so it falls back to next-auth.session-token and never
 * sees the real cookie — /admin always redirects to sign-in even after login.
 * Force the secure cookie name whenever we ship a production build or URL is https.
 */
const useSecureSessionCookie =
  process.env.NODE_ENV === "production" ||
  process.env.NEXTAUTH_URL?.startsWith("https://") === true;

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");
    const isAdminApi = req.nextUrl.pathname.startsWith("/api/v1/admin");

    // Check admin access
    if ((isAdminRoute || isAdminApi) && token?.role !== "admin" && token?.role !== "staff") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  },
  {
    pages: {
      signIn: "/signin",
    },
    secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
    cookies: {
      sessionToken: {
        name: useSecureSessionCookie
          ? "__Secure-next-auth.session-token"
          : "next-auth.session-token",
      },
    },
    callbacks: {
      authorized: ({ token, req }) => {
        const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");
        const isAdminApi = req.nextUrl.pathname.startsWith("/api/v1/admin");
        const isUserApi = req.nextUrl.pathname.startsWith("/api/v1/user");

        // Public routes
        if (!isAdminRoute && !isAdminApi && !isUserApi) {
          return true;
        }

        // Must be signed in. Do not return false for wrong admin role here — that
        // sends users to /signin again (looks like a redirect loop). Role checks
        // run in middleware above (redirect non-admins to /).
        if (!token) {
          return false;
        }

        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/v1/admin/:path*",
    "/api/v1/user/:path*",
  ],
};
