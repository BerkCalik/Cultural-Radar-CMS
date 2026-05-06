import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  logging: {
    fetches: {
      fullUrl: true,
    },
    serverFunctions: true,
    browserToTerminal: true,
  },
};

export default nextConfig;
