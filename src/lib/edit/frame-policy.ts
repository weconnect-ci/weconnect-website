/**
 * Response headers set by the middleware (ARCHITECTURE §8.5), independent of Next for the tests.
 *
 * - Every HTML response: `Content-Security-Policy: frame-ancestors 'self' <WC_ADMIN_ORIGIN>`, read
 *   at run time (the image is built without it). No `X-Frame-Options`: it would block the frame.
 * - During a preview: `X-Robots-Tag: noindex` and `Cache-Control: no-store` (§8.3).
 * - Every response (§11.9, « Front » line): `Referrer-Policy: strict-origin-when-cross-origin`,
 *   `X-Content-Type-Options: nosniff`, `Permissions-Policy: camera=(), geolocation=()`. The draft
 *   routes (`/api/draft…`) keep their own, stricter `Referrer-Policy: no-referrer` (the preview
 *   token travels in their address).
 */

/** Name of the cookie Next sets while its draft mode is on. */
export const DRAFT_MODE_COOKIE = "__prerender_bypass";

/**
 * The admin origin if it is exactly an origin (scheme, host, optional port: nothing else), else
 * `null`. A malformed value never reaches the header: it could not widen the policy.
 */
export function adminOrigin(value: string | undefined): string | null {
  const raw = value?.trim() ?? "";
  if (raw === "") return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin === raw.replace(/\/$/, "") ? url.origin : null;
  } catch {
    return null;
  }
}

export function frameAncestors(value: string | undefined) {
  const origin = adminOrigin(value);
  return origin ? `frame-ancestors 'self' ${origin}` : "frame-ancestors 'self'";
}

/** A request made while previewing: Next draft cookie or preview token cookie present. */
export const isPreviewRequest = (cookieNames: Iterable<string>) => {
  for (const name of cookieNames) if (name === DRAFT_MODE_COOKIE || name === "wc_preview") return true;
  return false;
};

/** Routes that set `Referrer-Policy: no-referrer` themselves: the middleware leaves it alone. */
const ownReferrerPolicy = (pathname: string) => pathname === "/api/draft" || pathname.startsWith("/api/draft/");

export function securityHeaders(adminOriginValue: string | undefined, preview: boolean, pathname = "/"): Record<string, string> {
  return {
    "Content-Security-Policy": frameAncestors(adminOriginValue),
    ...(ownReferrerPolicy(pathname) ? {} : { "Referrer-Policy": "strict-origin-when-cross-origin" }),
    "X-Content-Type-Options": "nosniff",
    "Permissions-Policy": "camera=(), geolocation=()",
    ...(preview ? { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } : {}),
  };
}
