import type { NextConfig } from "next";

const config: NextConfig = {
  // Notes are files on disk, read at build time. Nothing here is dynamic.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*"],
  },
  typescript: {
    // Type errors must fail the build. This is the default; stated so nobody
    // "fixes" a red build by flipping it.
    ignoreBuildErrors: false,
  },
};

export default config;
