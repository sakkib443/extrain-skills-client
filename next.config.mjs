/** @type {import('next').NextConfig} */
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The API server (the same address the site's pages call)
const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

const nextConfig = {
  // The Success Story page is hidden for now; delete this block to bring it back
  async redirects() {
    return [{ source: "/success-story/:path*", destination: "/", permanent: false }];
  },
  // SSLCommerz sends payment results (success, fail, cancel, IPN) to an address on this website and
  // the website hands them to the API. SSLCommerz turns away addresses with an IP number in them,
  // like the API's own sslip.io address, so on the API server SERVER_URL is this website's address.
  async rewrites() {
    return [
      { source: "/api/payment/sslcommerz/:path*", destination: `${API_ORIGIN}/api/payment/sslcommerz/:path*` },
      // Uploaded pictures are saved as "/uploads/…" and live on the API server
      { source: "/uploads/:path*", destination: `${API_ORIGIN}/uploads/:path*` },
    ];
  },
  // Pictures, logos and videos in /public: browsers keep them for a week instead of asking again on
  // every page (Next's default is max-age=0). To change a picture, save it under a new file name.
  async headers() {
    const week = "public, max-age=604800, stale-while-revalidate=86400";
    return ["/images/:path*", "/payments/:path*", "/og/:path*", "/videos/:path*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: week }],
    }));
  },
  images: {
    // Resized copies made by the image optimizer stay in browsers for a week (Next's default is 4 hours)
    minimumCacheTTL: 604800,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ibb.co",
      },
      {
        protocol: "https",
        hostname: "i.ibb.co.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "img.freepik.com",
      },
      {
        protocol: "https",
        hostname: "randomuser.me",
      },
      {
        // YouTube video thumbnails, used as course pictures
        protocol: "https",
        hostname: "i.ytimg.com",
      },
    ],
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      'tailwindcss': path.resolve(__dirname, 'node_modules/tailwindcss'),
      '@tailwindcss/postcss': path.resolve(__dirname, 'node_modules/@tailwindcss/postcss'),
    };
    return config;
  },
  turbopack: {},
};

export default nextConfig;


