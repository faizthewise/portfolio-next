/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/wedding-memories/faiz-harossa/:path*",
        destination: "/wedding-memories/faiz-harissa/:path*",
        permanent: true,
      },
    ];
  },
  experimental: {
    // Next 13.2 doesn't trace sharp's native binaries, so without this the
    // deployed function crashes on load. Covers yarn and pnpm layouts.
    outputFileTracingIncludes: {
      "/api/wedding-photo-thumbnail": [
        "node_modules/@img/sharp-*/**/*",
        "node_modules/.pnpm/sharp@*/node_modules/@img/sharp-*/**/*",
      ],
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
