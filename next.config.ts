import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Configure Next.js to use src directory structure
  experimental: {
    // Enable src directory support
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Warning: This allows production builds to successfully complete even if
    // your project has type errors.
    ignoreBuildErrors: true,
  },
  async headers() {
    return [
      {
        // Allow Google Sign-In scripts and iframes
        source: '/:path*',
        headers: [
          {
            key: 'Permissions-Policy',
            value: 'identity-credentials-get=(self "https://accounts.google.com")',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
    ];
  },
  async rewrites() {
    const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9000";
    // Ensure we don't have a trailing /api on the backend base
    const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;
    return [
      {
        source: "/api/:path*",
        destination: `${normalizedBackend}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
