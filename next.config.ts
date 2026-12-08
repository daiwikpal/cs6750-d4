import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      { source: "/deck/lecture-9/summary", destination: "/lectures/lecture-9", permanent: false },
      { source: "/lectures/lecture-9/sessions", destination: "/lectures/lecture-9", permanent: false },
      { source: "/lectures/lecture-9/sessions/section-b", destination: "/lectures/lecture-9?section=b", permanent: false },
    ];
  },
};
export default nextConfig;
