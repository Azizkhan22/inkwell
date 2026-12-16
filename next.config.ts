import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't advertise the framework in response headers.
  poweredByHeader: false,
  // Load mammoth (.docx import) from node_modules at runtime instead of bundling it.
  serverExternalPackages: ["mammoth"],
};

export default nextConfig;
