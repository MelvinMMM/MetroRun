import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: [
    "192.168.1.134",
    "192.168.1.134:3000",
    "localhost:3000",
    "127.0.0.1:3000",
    "192.168.1.*",
    "192.168.*.*",
    "10.*.*.*",
    "172.*.*.*",
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
