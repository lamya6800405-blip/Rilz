import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function nextConfig(phase: string): NextConfig {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    reactStrictMode: true,
    eslint: {
      ignoreDuringBuilds: true,
    },
    typescript: {
      ignoreBuildErrors: false,
    },
    // Allow access to remote image placeholder.
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'picsum.photos',
          port: '',
          pathname: '/**', // This allows any path under the hostname
        },
      ],
    },
    output: 'standalone',
    outputFileTracingExcludes: {
      '*': [
        './.next-dev/**',
        './.aistudio/**',
        './node_modules/firebase-tools/**',
        './node_modules/@types/**',
      ],
    },
    experimental: {
      optimizePackageImports: ['lucide-react', 'motion', '@base-ui/react'],
      webpackMemoryOptimizations: true,
    },
    webpack: (config, { dev }) => {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      if (dev && process.env.DISABLE_HMR === 'true') {
        config.watchOptions = {
          ignored: /.*/,
        };
      }
      if (dev) {
        config.devtool = 'cheap-module-source-map';
      }
      if (dev && config.output) {
        config.output.chunkLoadTimeout = 180000;
      }
      return config;
    },
  };
}
