import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // The MetaMask Stellar module (pulled in by the wallet kit) imports
    // "@creit.tech/stellar-wallets-kit", but the kit is installed from JSR
    // as "@creit-tech/stellar-wallets-kit". Point the old name at the new one.
    resolveAlias: {
      "@creit.tech/stellar-wallets-kit": "@creit-tech/stellar-wallets-kit",
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
