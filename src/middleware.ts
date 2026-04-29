import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * Only use the __Secure- prefixed cookie when the site is served over HTTPS.
 * Using it on plain HTTP causes the browser to reject the cookie entirely,
 * breaking login even though credentials are correct.
 */
const useSecureSessionCookie =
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
