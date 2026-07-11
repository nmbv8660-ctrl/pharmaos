import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel: remove "standalone" — Vercel handles deployment automatically
  // (Keep for self-hosted/sandbox: output: "standalone")
  ...(process.env.VERCEL ? {} : { output: "standalone" }),

  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,

  // Allow cross-origin requests (needed for sandbox, harmless on Vercel)
  allowedDevOrigins: [
    "*.space-z.ai",
    "*.chatglm.cn",
    "*.z.ai",
    "localhost",
    "127.0.0.1",
  ],

  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, HEAD, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "*" },
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      },
    ];
  },
};

export default nextConfig;
