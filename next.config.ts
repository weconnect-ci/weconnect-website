import type { NextConfig } from "next";

/**
 * Origin of the backend media (ARCHITECTURE §10.3), the only remote image source allowed.
 * Backend media go through the variant loader of src/lib/media.ts, never through Next's optimizer.
 */
function mediaRemotePatterns(): NonNullable<NextConfig["images"]>["remotePatterns"] {
  try {
    const origin = new URL(process.env.WC_MEDIA_ORIGIN ?? "");
    const protocol = origin.protocol === "http:" ? "http" : "https";
    return [{ protocol, hostname: origin.hostname, port: origin.port, pathname: "/**" }];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (.next/standalone/server.js).
  output: "standalone",
  reactStrictMode: true,
  // Lets a production build run alongside `next dev` (e.g. NEXT_DIST_DIR=.next-prod).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: { remotePatterns: mediaRemotePatterns() },
  // Pages are rendered at request time (ADR-03). Metadata stays in <head> for every client,
  // as for a static page: social previews and crawlers read it there, and the cached reads
  // make the wait negligible. Without this, Next streams it into <body> for browsers.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [{ source: "/branches", destination: "/communaute", permanent: true }];
  },
};

export default nextConfig;
