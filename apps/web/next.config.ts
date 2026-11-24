import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  transpilePackages: ['@inviteo/domain', '@inviteo/i18n'],
  reactStrictMode: true,
  typedRoutes: true,
  images: {
    remotePatterns: [],
  },
};

export default withNextIntl(nextConfig);
