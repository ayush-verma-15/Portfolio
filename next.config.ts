import type { NextConfig } from "next";
import { existsSync } from "node:fs";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_CERTIFICATE_BASE: existsSync("public/certificates")
      ? process.env.NEXT_PUBLIC_BASE_PATH || ""
      : "https://ayush-verma-portfolio-henna.vercel.app",
  },
  ...(process.env.NEXT_PUBLIC_BASE_PATH || process.env.STATIC_EXPORT === "1" ? { output: "export", trailingSlash: true, basePath: process.env.NEXT_PUBLIC_BASE_PATH || "" } : {}),
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  images: { unoptimized: true },
};

export default nextConfig;
