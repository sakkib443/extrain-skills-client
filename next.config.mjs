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
    return [{ source: "/api/payment/sslcommerz/:path*", destination: `${API_ORIGIN}/api/payment/sslcommerz/:path*` }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.bdcallingacademy.com",
      },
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
        hostname: "res.cloudinary.com",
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


