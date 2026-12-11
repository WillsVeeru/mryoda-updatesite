import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true, // export routes as folder/index.html so static hosts (Netlify) serve pretty URLs
  images: { unoptimized: true },
  /* a production build can use its own dir (NEXT_DIST_DIR=.next-build) so it does not fight a
     running dev server over .next. Note: with output:"export" the exported site is written INTO
     that dir, so rename it to out/ afterwards; a plain build (no env var) exports to out/ as usual. */
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
