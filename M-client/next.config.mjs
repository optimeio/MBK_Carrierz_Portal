import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const defaultLocalApiUrl = "http://localhost:5003";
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

  // Prevent these Node.js-only packages from being bundled into the browser build
  transpilePackages: ['@heroicons/react'],
  

  experimental: {
    // Tree-shake large packages at compile time (Next.js 14+)
    optimizePackageImports: [
      '@heroicons/react',
      'antd', '@ant-design/icons', 'lucide-react',
      'framer-motion', 'date-fns',
      '@fullcalendar/core', '@fullcalendar/react',
    ],
  },

  async headers() {
    const isProd = process.env.NODE_ENV === "production";
    
    const connectSources = ["'self'", "https://*.getstream.io", "https://*.stream-io-api.com", "https://*.firebaseapp.com", "https://*.googleapis.com", "https://*.firebase.com"];
    const imgSources = ["'self'", "data:", "blob:", "https://res.cloudinary.com", "https://i.ibb.co", "https://maps.gstatic.com", "https://*.googleapis.com"];
    const scriptSources = ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://maps.googleapis.com", "https://apis.google.com"];
    const styleSources = ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"];
    const fontSources = ["'self'", "data:", "https://fonts.gstatic.com"];
    const frameSources = ["'self'", "https://*.firebaseapp.com"];
    
    if (isProd) {
      connectSources.push("https://trainer.mbktechnologies.info", "https://*.mbktechnologies.info", "wss://trainer.mbktechnologies.info", "wss://*.mbktechnologies.info");
      imgSources.push("https://trainer.mbktechnologies.info", "https://*.mbktechnologies.info");
      scriptSources.push("https://trainer.mbktechnologies.info", "https://*.mbktechnologies.info");
      styleSources.push("https://trainer.mbktechnologies.info", "https://*.mbktechnologies.info");
    } else {
      connectSources.push("http://localhost:5003", "http://localhost:5001", "http://localhost:5006", "http://localhost:3001", "http://localhost:5000", "ws://localhost:*", "wss://localhost:*");
      imgSources.push("http://localhost:5003", "http://localhost:5001", "http://localhost:5006", "http://localhost:3001", "http://localhost:5000");
      scriptSources.push("http://localhost:5003", "http://localhost:5001", "http://localhost:5006", "http://localhost:3001", "http://localhost:5000");
      styleSources.push("http://localhost:5003", "http://localhost:5001", "http://localhost:5006", "http://localhost:3001", "http://localhost:5000");
    }

    const csp = [
      `default-src 'self'`,
      `connect-src ${connectSources.join(" ")}`,
      `img-src ${imgSources.join(" ")}`,
      `script-src ${scriptSources.join(" ")}`,
      `style-src ${styleSources.join(" ")}`,
      `font-src ${fontSources.join(" ")}`,
      `frame-src ${frameSources.join(" ")}`,
    ].join("; ");

    const headers = [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
          { key: 'Content-Security-Policy', value: csp },
        ],
      },
    ];

    if (isProd) {
      headers.push(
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
      );
    }

    headers.push({
      // API responses should NOT be cached by CDN
      source: '/api/:path*',
      headers: [
        { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' },
      ],
    });

    return headers;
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
