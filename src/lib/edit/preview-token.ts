import { errors, jwtVerify, type JWTPayload } from "jose";

/**
 * Preview token of the visual editor (ARCHITECTURE §8.3): a JWT HS256 signed by Laravel with
 * PREVIEW_TOKEN_SECRET, valid 15 minutes at most.
 *
 *   { iss: "wc-backend", aud: "wc-front", sub, scope: "edit" | "preview", cs, ch, path, iat, exp, jti }
 *
 * Pure functions (no Next API): used by `/api/draft`, by the layout (channel and scope of the
 * editor bridge) and by the unit tests.
 */

export const PREVIEW_COOKIE = "wc_preview";
export const PREVIEW_ISSUER = "wc-backend";
export const PREVIEW_AUDIENCE = "wc-front";
/** A token never lives more than 15 minutes (§8.3). */
export const PREVIEW_MAX_LIFETIME_SECONDS = 900;
/** Longer than any token Laravel signs: a bigger value is refused before any parsing. */
const MAX_TOKEN_LENGTH = 4096;
/** `ch`: 128 random bits in base64url (22 characters), up to 512 bits. */
const CHANNEL_PATTERN = /^[A-Za-z0-9_-]{22,86}$/;
/** The backend issues paths of 300 characters at most. */
const MAX_PATH_LENGTH = 300;
/** Below 32 characters the backend disables the preview (§11.8): the site refuses every token too. */
export const MIN_SECRET_LENGTH = 32;

export type PreviewScope = "edit" | "preview";

export type PreviewClaims = {
  sub: string;
  scope: PreviewScope;
  /** Open changeset of `sub`. */
  cs: number;
  /** postMessage channel shared with the admin (§8.4). */
  ch: string;
  path: string;
  iat: number;
  exp: number;
};

export type PreviewTokenCheck =
  | { ok: true; claims: PreviewClaims }
  /** `expired`: signature, issuer and audience are valid, only the lifetime is over. */
  | { ok: false; reason: "expired"; claims: PreviewClaims }
  | { ok: false; reason: "invalid" };

const secretKey = (secret: string) => new TextEncoder().encode(secret);

/** Claims of an authentic payload, or `null` when a required claim is missing or malformed. */
function claimsOf(payload: JWTPayload): PreviewClaims | null {
  const { sub, scope, cs, ch, path, iat, exp } = payload as Record<string, unknown>;
  const subject = typeof sub === "number" ? String(sub) : sub;
  if (typeof subject !== "string" || subject === "") return null;
  if (scope !== "edit" && scope !== "preview") return null;
  if (typeof cs !== "number" || !Number.isInteger(cs) || cs < 1) return null;
  if (typeof ch !== "string" || !CHANNEL_PATTERN.test(ch)) return null;
  if (typeof path !== "string" || !isSafePreviewPath(path)) return null;
  if (typeof iat !== "number" || typeof exp !== "number") return null;
  if (exp - iat > PREVIEW_MAX_LIFETIME_SECONDS || exp <= iat) return null;
  return { sub: subject, scope, cs, ch, path, iat, exp };
}

/**
 * Verifies a preview token with jose: HS256 signature, `iss`, `aud`, `exp` (§8.3, step 3.1),
 * plus the claims the site relies on (scope, channel, path) and a lifetime of 15 minutes at most.
 * An expired but authentic token gives its claims back, so that the site can tell the admin
 * (`expired`) on the right channel.
 */
export async function verifyPreviewToken(
  token: string,
  secret: string | undefined,
  now: Date = new Date(),
): Promise<PreviewTokenCheck> {
  if (!secret || secret.length < MIN_SECRET_LENGTH || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    return { ok: false, reason: "invalid" };
  }
  try {
    const { payload } = await jwtVerify(token, secretKey(secret), {
      algorithms: ["HS256"],
      issuer: PREVIEW_ISSUER,
      audience: PREVIEW_AUDIENCE,
      requiredClaims: ["exp", "iat", "sub"],
      currentDate: now,
    });
    const claims = claimsOf(payload);
    // An `iat` in the future (beyond a small clock skew) is not a token Laravel just signed.
    if (!claims || claims.iat > Math.floor(now.getTime() / 1000) + 60) return { ok: false, reason: "invalid" };
    return { ok: true, claims };
  } catch (error) {
    if (error instanceof errors.JWTExpired) {
      // jose checks the signature before the claims: this payload is authentic.
      const issuerOk = error.payload.iss === PREVIEW_ISSUER;
      const audience = error.payload.aud;
      const audienceOk = audience === PREVIEW_AUDIENCE || (Array.isArray(audience) && audience.includes(PREVIEW_AUDIENCE));
      const claims = issuerOk && audienceOk ? claimsOf(error.payload) : null;
      if (claims) return { ok: false, reason: "expired", claims };
    }
    return { ok: false, reason: "invalid" };
  }
}

/**
 * Path of the redirection after `/api/draft` (§8.3, step 3.2): it starts with `/`, never with
 * `//`, and contains neither a backslash, nor a control character or a space: a scheme
 * (`https:`, `javascript:`) can therefore never start it. It must also resolve on the site
 * itself: no open redirect.
 */
export function isSafePreviewPath(path: string): boolean {
  if (path.length === 0 || path.length > MAX_PATH_LENGTH) return false;
  if (!path.startsWith("/") || path.startsWith("//")) return false;
  if (/[\\\u0000- \u007f]/.test(path)) return false;
  try {
    const base = "https://front.invalid";
    return new URL(path, base).origin === base;
  } catch {
    return false;
  }
}

/** Seconds left before `exp`, for the cookie `Max-Age` (never negative). */
export const secondsLeft = (claims: PreviewClaims, now: Date = new Date()) =>
  Math.max(0, claims.exp - Math.floor(now.getTime() / 1000));
