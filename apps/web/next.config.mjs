/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    // Baked per deployment. Production builds of inviteo.me get "false".
    NEXT_PUBLIC_DEVELOPER_ACCESS: process.env.VERCEL_ENV === 'production' ? 'false' : 'true',
  },
  transpilePackages: ['@inviteo/domain', '@inviteo/i18n'],
  reactStrictMode: true,
  images: {
    remotePatterns: [],
  },
  async rewrites() {
    // beforeFiles: run before the App Router filesystem, otherwise /__/auth
    // is swallowed as a Next 404 and Google redirect signup breaks.
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'inviteo-2411';
    return {
      beforeFiles: [
        {
          source: '/__/auth/:path*',
          destination: `https://${projectId}.firebaseapp.com/__/auth/:path*`,
        },
        {
          source: '/__/firebase/:path*',
          destination: `https://${projectId}.firebaseapp.com/__/firebase/:path*`,
        },
      ],
    };
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
        ],
      },
      {
        source: '/assets/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/i/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
};

export default nextConfig;
