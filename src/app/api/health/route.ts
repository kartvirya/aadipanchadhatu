import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { appBaseUrl, isEmailConfigured } from "@/lib/email/mailer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/** NextAuth + Google OAuth: must match an entry in Google Cloud → Authorized redirect URIs (exact string). */
function googleOAuthRedirectUriFromEnv(): string | null {
  const raw = process.env.NEXTAUTH_URL?.trim();
  if (!raw) return null;
  const base = raw.replace(/\/+$/, "");
  return `${base}/api/auth/callback/google`;
}

export async function GET() {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    
    // Get basic system info including Railway-specific details
    const healthStatus = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      database: "connected",
      uptime: Math.floor(process.uptime()),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100,
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100,
      },
      railway: {
        environment: process.env.RAILWAY_ENVIRONMENT_NAME || 'unknown',
        service: process.env.RAILWAY_SERVICE_NAME || 'unknown',
        domain: process.env.RAILWAY_PUBLIC_DOMAIN || process.env.RAILWAY_STATIC_URL || 'unknown',
        deployment: process.env.RAILWAY_DEPLOYMENT_ID || 'unknown',
      },
      services: {
        nextAuth: process.env.NEXTAUTH_URL ? "configured" : "not configured",
        /** Paste this exact value into Google OAuth "Authorized redirect URIs" if you see redirect_uri_mismatch. */
        googleOAuthRedirectUri: googleOAuthRedirectUriFromEnv(),
        publicAppUrl: appBaseUrl() ? "configured" : "not configured",
        esewa: process.env.NEXT_PUBLIC_ESEWA_MERCHANT_CODE
          ? "configured"
          : "not configured",
        smtp: isEmailConfigured() ? "configured" : "not configured",
      },
    };

    return NextResponse.json(healthStatus, { status: 200 });
  } catch (error) {
    console.error('Health check failed:', error);
    
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        database: "disconnected",
        environment: process.env.NODE_ENV || 'development',
        error: error instanceof Error ? error.message : "Unknown error",
        railway: {
          environment: process.env.RAILWAY_ENVIRONMENT_NAME || 'unknown',
          service: process.env.RAILWAY_SERVICE_NAME || 'unknown',
          domain: process.env.RAILWAY_PUBLIC_DOMAIN || process.env.RAILWAY_STATIC_URL || 'unknown',
        }
      },
      { status: 503 }
    );
  }
}
