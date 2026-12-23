import type { NextConfig } from "next";

/**
 * Sent on every route: no MIME sniffing, no full URLs to other sites (pinned rather than left to
 * each browser's default), and only the page itself, the badcodes.dev portfolio and its subdomains may frame it.
 * No X-Frame-Options goes with it: that header cannot name another origin, so SAMEORIGIN would
 * block the portfolio's embed in the very browsers that read it, and every browser that supports
 * frame-ancestors ignores it. Widening the list (previews, localhost) is a decision, not a fix.
 */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://badcodes.dev https://*.badcodes.dev" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // Checked after static routes, so /llms.txt, /llms-full.txt and /robots.txt still win.
  async rewrites() {
    // The IndexNow key file: an IndexNow key is 8 to 128 letters, digits or dashes.
    return [{ source: "/:key([A-Za-z0-9-]{8,128}).txt", destination: "/indexnow/:key" }];
  },
};

export default nextConfig;
