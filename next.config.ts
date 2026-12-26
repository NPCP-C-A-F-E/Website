import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  agentRules: false,
  turbopack: { root: path.resolve(__dirname) },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
};

export default config;
