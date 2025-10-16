import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
 images: {
    domains: ["ontimecourier.s3.eu-north-1.amazonaws.com"],
  },
  // plugins: [require("tailwind-scrollbar-hide")],
};

export default nextConfig;
