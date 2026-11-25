/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@inviteo/domain', '@inviteo/i18n'],
  reactStrictMode: true,
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
