/**
 * Deployment configuration (environment), not content: it stays in the code after F4.
 *
 * Public URL used for canonical links, sitemap and social previews:
 * 1. NEXT_PUBLIC_SITE_URL (set at build time, e.g. https://weconnect-ci.com)
 * 2. the production URL Vercel injects at build time
 * 3. local development
 */
function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const siteConfig = {
  url: siteUrl(),
  /** Open Graph locale. */
  locale: "fr_CI",
} as const;
