import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configurações para otimizar prefetch e evitar conflitos
  experimental: {
    optimizePackageImports: ['lucide-react', '@tanstack/react-query']
  },
  // Configurações de compilação
  typescript: {
    ignoreBuildErrors: false
  },
  eslint: {
    ignoreDuringBuilds: false
  }
};

export default nextConfig;
