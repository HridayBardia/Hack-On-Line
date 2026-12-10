import type { NextConfig } from "next";

// Runs on Vercel. The public pages are prerendered; login, portal and admin run on the server.
// Server code runs in Singapore (vercel.json "regions"), next to the TiDB database, so each query is a short trip.
// Security headers are in vercel.json.
const nextConfig: NextConfig = {
  experimental: {
    // The admin's Unstop CSV upload. Vercel caps request bodies at 4.5 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
