import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Uncomment below for Hostinger VPS deployment:
  // output: "standalone",

  // @ts-ignore
  devIndicators: false,

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
