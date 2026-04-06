import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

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
