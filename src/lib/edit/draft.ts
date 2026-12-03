import {
  isSafePreviewPath,
  PREVIEW_COOKIE,
  secondsLeft,
  verifyPreviewToken,
} from "./preview-token";

/**
 * `/api/draft` and `/api/draft/disable` (ARCHITECTURE §8.3), independent of Next so that they can
 * be unit tested: Next's draft mode is passed in (`enableDraftMode`, `disableDraftMode`).
 *
 *   GET /api/draft?token=<JWT>&path=/a-propos
 *     1. verifies the token (signature, iss, aud, exp);   → 401 without detail otherwise
 *     2. verifies the path (`/…`, never `//`, no `\`);      → 400 without detail otherwise
 *     3. enables Next's draft mode;
 *     4. sets `wc_preview=<JWT>`: HttpOnly, Secure, SameSite=None, Path=/, Max-Age = lifetime left;
 *     5. redirects (307) to the path.
 *   GET /api/draft/disable?path=/a-propos
 *     disables the draft mode, deletes the cookie and redirects (307) to the path, or `/`.
 */

export type DraftDependencies = {
  /** PREVIEW_TOKEN_SECRET: empty or missing means every token is refused. */
  secret: string | undefined;
  enableDraftMode: () => Promise<void>;
  now?: () => Date;
};

const noStore = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" };

/** The preview cookie, with the attributes a cross-site frame needs (§8.3, step 3.4). */
export const previewCookie = (value: string, maxAge: number) =>
  `${PREVIEW_COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None`;

/** Error page without any detail: neither the reason nor the token is echoed. */
function refusal(status: 400 | 401) {
  const html =
    '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex">' +
    "<title>Aperçu indisponible</title></head><body><p>Aperçu indisponible.</p></body></html>";
  return new Response(html, { status, headers: { ...noStore, "Content-Type": "text/html; charset=utf-8" } });
}

function redirect(path: string, cookie: string) {
  return new Response(null, { status: 307, headers: { ...noStore, Location: path, "Set-Cookie": cookie } });
}

export async function handleDraft(url: URL, deps: DraftDependencies): Promise<Response> {
  const now = deps.now ? deps.now() : new Date();
  const token = url.searchParams.get("token") ?? "";
  const check = await verifyPreviewToken(token, deps.secret, now);
  if (!check.ok) return refusal(401);

  const maxAge = secondsLeft(check.claims, now);
  if (maxAge === 0) return refusal(401);

  const path = url.searchParams.get("path") ?? check.claims.path;
  if (!isSafePreviewPath(path)) return refusal(400);

  await deps.enableDraftMode();
  return redirect(path, previewCookie(token, maxAge));
}

export async function handleDraftDisable(url: URL, deps: { disableDraftMode: () => Promise<void> }): Promise<Response> {
  const requested = url.searchParams.get("path") ?? "/";
  await deps.disableDraftMode();
  return redirect(isSafePreviewPath(requested) ? requested : "/", previewCookie("", 0));
}
