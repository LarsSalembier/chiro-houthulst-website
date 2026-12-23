/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful for Docker builds.
 */
import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
  async redirects() {
    return [
      {
        source: "/beheer/users",
        destination: "/beheer/leiding",
        permanent: true,
      },
      {
        source: "/beheer/contactpersonen",
        destination: "/beheer/leiding",
        permanent: true,
      },
      {
        source: "/beheer/locaties",
        destination: "/beheer/algemeen",
        permanent: false,
      },
      {
        source: "/beheer/fotos",
        destination: "/beheer/galerij",
        permanent: true,
      },
      {
        source: "/beheer/groepen",
        destination: "/beheer/afdelingen",
        permanent: true,
      },
      {
        source: "/beheer/lidmaatschap",
        destination: "/beheer/homepage",
        permanent: true,
      },
      {
        source: "/beheer/instellingen",
        destination: "/beheer/algemeen",
        permanent: true,
      },
      {
        source: "/leidingsportaal",
        destination: "/beheer",
        permanent: true,
      },
      {
        source: "/leidingsportaal/admin/:path*",
        destination: "/beheer/:path*",
        permanent: true,
      },
      {
        source: "/leidingsportaal/:path*",
        destination: "/beheer",
        permanent: true,
      },
    ];
  },
  experimental: {
    // Without internet, navigations and saves wait and retry by themselves
    // instead of failing; useOffline() shows the notice (connection-notice).
    useOffline: true,
  },
  async headers() {
    return [
      {
        // The service worker (offline page) must always be the latest.
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },
  images: {
    // Uploads never change (a new photo gets a new address), so an optimised
    // version can stay cached for a month instead of the default 4 hours.
    // With a site this quiet, 4 hours meant most visitors waited for
    // UploadThing (1-2s) because their version had expired.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // Fewer widths: every one is a separate version to make and cache, so
    // fewer means each is far more likely to be ready. No 4K (3840).
    deviceSizes: [640, 828, 1080, 1440, 1920],
    imageSizes: [96, 256, 384],
    // WebP only: AVIF is a bit smaller but much slower to make, which is
    // exactly the first-visit wait.
    formats: ["image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "o3x7nz292y.ufs.sh",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "scontent-bru2-1.xx.fbcdn.net",
      },
      {
        protocol: "https",
        hostname: "*.fbcdn.net",
      },
      {
        protocol: "https",
        hostname: "utfs.io",
      },
    ],
  },
};

export default config;
