import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@inviteo/domain', '@inviteo/i18n'],
  reactStrictMode: true,
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
