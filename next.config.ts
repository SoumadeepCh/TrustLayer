import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  serverExternalPackages: ["argon2", "@prisma/client", "prisma"],
};

export default nextConfig;
