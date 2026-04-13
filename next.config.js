/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable standalone output for Docker optimization
  output: 'standalone',

  images: {
    // Default optimizer fetches each URL server-side; on Railway that often 400s for
    // same-origin /api/v1/files, /uploads, and some /public assets, and 403s for
    // hosts (e.g. stock CDNs) that block non-browser requests. Serve src directly.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
      },
    ],
  },

  // Move serverComponentsExternalPackages out of experimental (Next.js 15+)
  serverExternalPackages: ['@prisma/client'],

  // Performance optimizations
  experimental: {
    esmExternals: true,
    // Media library accepts ZIP uploads up to 200MB.
    // Keep a small buffer above UI limit to avoid parser failures near the cap.
    middlewareClientMaxBodySize: '220mb',
  },

  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },

  // Environment variables validation
  env: {
    RAILWAY_ENVIRONMENT_NAME: process.env.RAILWAY_ENVIRONMENT_NAME,
    RAILWAY_PUBLIC_DOMAIN: process.env.RAILWAY_PUBLIC_DOMAIN,
  },
};

module.exports = nextConfig;
