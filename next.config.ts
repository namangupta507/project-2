import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "192.168.10.84",
        port: "8000",
        pathname: "/media/**",
      },
    ],
  },

  async rewrites() {
    return [
      {
        source: "/dashboard/tutor-ai/:path*",
        destination: "/dashboard/chat/:path*",
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/dashboard/chat/:path*",
        destination: "/dashboard/tutor-ai/:path*",
        permanent: true,
      },
    ];
  },
};
export default nextConfig;
