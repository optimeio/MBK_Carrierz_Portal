import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const defaultLocalApiUrl = "http://localhost:5000";
const rawBaseUrl = (process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "").trim();
const cleanBaseUrl = rawBaseUrl ? rawBaseUrl.replace(/\/+$/, "").replace(/\/api\/?$/i, "") : "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output creates a minimal deployment bundle (ideal for Docker)
  output: 'standalone',

  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000, // 1 year
    remotePatterns: [
      { protocol: 'https', hostname: '**.cloudinary.com' },
      { protocol: 'https', hostname: '**.mbktechnologies.info' },
    ],
  },

  // Enable gzip/brotli response compression
  compress: true,
  // Remove X-Powered-By fingerprinting header
  poweredByHeader: false,
  reactStrictMode: true,
  // Don't ship source maps to production (reduces bundle & hides source code)
  productionBrowserSourceMaps: false,

  // Tree-shake icon libraries — only import the icons actually used
  modularizeImports: {
    'lucide-react': { transform: 'lucide-react/dist/esm/icons/{{member}}' },
    '@heroicons/react/24/outline': { transform: '@heroicons/react/24/outline/{{member}}' },
    '@heroicons/react/24/solid': { transform: '@heroicons/react/24/solid/{{member}}' },
    'date-fns': { transform: 'date-fns/{{member}}' },
  },

  experimental: {
    // Tree-shake large packages at compile time (Next.js 14+)
    optimizePackageImports: [
      'antd', '@ant-design/icons', 'lucide-react',
      '@heroicons/react', 'framer-motion', 'date-fns',
      '@fullcalendar/core', '@fullcalendar/react',
    ],
    // Prevent these Node.js-only packages from being bundled into the browser build
    serverExternalPackages: ['mongoose', 'ioredis', 'bcryptjs', 'nodemailer'],
  },

  async headers() {
    return [
      {
        // Security headers for all pages
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
        ],
      },
      {
        // Immutable cache for hashed Next.js static chunks
        source: '/_next/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // Long-lived cache for logos (versioned manually)
        source: '/logos/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // Vary header for images so CDN serves correct format per browser
        source: '/_next/image',
        headers: [
          { key: 'Vary', value: 'Accept' },
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // API responses should NOT be cached by CDN
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' },
        ],
      },
    ];
  },

  async rewrites() {
    if (process.env.NODE_ENV !== "development") {
      return [];
    }

    return [
      {
        source: "/api/:path*",
        destination: `${cleanBaseUrl || defaultLocalApiUrl}/api/:path*`,
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
