import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(__dirname, '..');
const withBundleAnalyzer =
  process.env.ANALYZE === 'true'
    ? (await import('@next/bundle-analyzer')).default({
        enabled: true,
        openAnalyzer: false,
      })
    : (config) => config;
const isProduction = process.env.NODE_ENV === 'production';
const isAnalyzeBuild = process.env.ANALYZE === 'true';
const isPerfInspectBuild =
  process.env.PERF_INSPECT === 'true' || isAnalyzeBuild;

// Normalize backend origin so rewrites can target local/dev/prod reliably.
const rawApiOrigin = (
  process.env.API_ORIGIN ||
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://127.0.0.1:5000'
).trim();
const backendOrigin = rawApiOrigin.replace(/\/+$/, '').replace(/\/api\/?$/i, '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  onDemandEntries: {
    // Keep many pages warm in dev so page switching doesn't trigger recompiles often.
    maxInactiveAge: 2 * 60 * 60 * 1000,
    pagesBufferLength: 40,
  },

  // Keep tracing aligned to the workspace root used by dependency resolution.
  outputFileTracingRoot: workspaceRoot,

  compiler: {
    removeConsole: isProduction
      ? { exclude: ['error', 'warn'] }
      : false,
  },

  experimental: {
    // Enable CSS optimization and package imports in both dev and prod for better dev performance
    // and lighthouse scores during development.
    optimizeCss: true,
    optimizePackageImports: [
          'antd',
          '@ant-design/icons',
          '@heroicons/react',
          'lucide-react',
          'framer-motion',
          'date-fns',
          '@radix-ui/react-avatar',
          '@radix-ui/react-dialog',
          '@radix-ui/react-dropdown-menu',
          '@radix-ui/react-scroll-area',
          'leaflet',
          'react-leaflet',
          '@fullcalendar/react',
          '@fullcalendar/daygrid',
          '@fullcalendar/timegrid',
          '@fullcalendar/interaction',
    ],
    cssChunking: true,
  },

  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'firebasestorage.googleapis.com' }
    ]
  },

  // Keep normal builds strict; allow inspect builds to bypass TypeScript worker
  // issues in restricted environments.
  typescript: { ignoreBuildErrors: isPerfInspectBuild },

  // Using Webpack (stable) instead of Turbopack for reliable chunk naming.
  // jsPDF alias for both bundlers.
  turbopack: {
    resolveAlias: {
      jspdf: 'jspdf/dist/jspdf.es.min.js',
    },
  },
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      jspdf: 'jspdf/dist/jspdf.es.min.js',
    };

    if (!isServer) {
      config.optimization.splitChunks = {
        ...config.optimization.splitChunks,
        cacheGroups: {
          ...config.optimization.splitChunks.cacheGroups,
          antd: {
            name: 'vendor-antd',
            test: /[\\/]node_modules[\\/](antd|@ant-design)[\\/]/,
            chunks: 'async',
            priority: 20,
          },
          calendar: {
            name: 'vendor-calendar',
            test: /[\\/]node_modules[\\/]@fullcalendar[\\/]/,
            chunks: 'async',
            priority: 20,
          },
          maps: {
            name: 'vendor-maps',
            test: /[\\/]node_modules[\\/](leaflet|react-leaflet|@react-google-maps)[\\/]/,
            chunks: 'async',
            priority: 20,
          },
          chat: {
            name: 'vendor-chat',
            test: /[\\/]node_modules[\\/](stream-chat|stream-chat-react|socket\.io-client)[\\/]/,
            chunks: 'async',
            priority: 20,
          },
        }
      };
    }

    if (isAnalyzeBuild) {
      // Analyzer-only: avoid source-map/minifier JSON parse issues in this workspace.
      config.devtool = false;
      if (config.optimization) {
        config.optimization.minimize = false;
      }
    }
    return config;
  },

  // API proxy so the frontend can call backend routes through one domain.
  async rewrites() {
    return [
      // Legacy compatibility: some client code still references /api/uploads/*
      {
        source: '/api/uploads/:path*',
        destination: `${backendOrigin}/uploads/:path*`,
      },
      // Support direct media URLs like /uploads/*
      {
        source: '/uploads/:path*',
        destination: `${backendOrigin}/uploads/:path*`,
      },
      {
        source: '/api/:path*',
        destination: `${backendOrigin}/api/:path*`,
      },
      // Socket.IO proxy setup just in case
      {
        source: '/socket.io/:path*',
        destination: `${backendOrigin}/socket.io/:path*`,
      }
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
