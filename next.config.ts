import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Optimized images (/_next/image) open in the browser when viewed in a new
    // tab, instead of downloading. Next defaults to "attachment" to guard
    // against arbitrary remote images; this site serves only its own local
    // images and does not allow SVG, so "inline" is safe.
    contentDispositionType: "inline",
  },
};

export default nextConfig;
