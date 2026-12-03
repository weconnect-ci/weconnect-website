/**
 * Response headers set by the middleware (ARCHITECTURE §8.5), independent of Next for the tests.
 *
 * - Every HTML response: `Content-Security-Policy: frame-ancestors 'self' <WC_ADMIN_ORIGIN>`, read
 *   at run time (the image is built without it). No `X-Frame-Options`: it would block the frame.
 * - During a preview: `X-Robots-Tag: noindex` and `Cache-Control: no-store` (§8.3).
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

export function securityHeaders(adminOriginValue: string | undefined, preview: boolean): Record<string, string> {
  return {
    "Content-Security-Policy": frameAncestors(adminOriginValue),
    ...(preview ? { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } : {}),
  };
}
