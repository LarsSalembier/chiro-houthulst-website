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
