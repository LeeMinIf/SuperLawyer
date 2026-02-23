import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // During migration, ignore ESLint errors in build
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false, // Keep TypeScript checking enabled
  },
  // Skip static page generation during build (SSR only)
  output: 'standalone',
  // Suppress hydration warnings caused by browser extensions in development
  ...(process.env.NODE_ENV === 'development' && {
    onDemandEntries: {
      maxInactiveAge: 25 * 1000,
      pagesBufferLength: 2,
    },
  }),
  // Suppress hydration warnings (caused by browser extensions like Keychain)
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
    }
    // Exclude pdfmake from webpack bundling on server side
    // This allows pdfmake to use native Node.js modules properly
    if (isServer) {
      config.externals = config.externals || [];
      config.externals.push({
        'pdfmake': 'commonjs pdfmake',
        'pdfmake/src/printer': 'commonjs pdfmake/src/printer',
      });
    }
    return config;
  },
};

export default nextConfig;
