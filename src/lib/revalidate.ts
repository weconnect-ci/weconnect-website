import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * On-demand regeneration (ARCHITECTURE §7.3), independent of Next so that it can be unit tested.
 *
 *   POST /api/revalidate
 *   X-WC-Timestamp: Unix seconds
 *   X-WC-Signature: lowercase hex of HMAC-SHA256(REVALIDATE_SECRET, timestamp + "." + raw body)
 *   Body: { "tags": ["page:home", …], "reason": "changeset:42" }
 *
 * 200 { revalidated, now } ; 401 bad signature or timestamp outside ±300 s ; 422 invalid tags ;
 * 413 body larger than 64 KB (C27), refused before it is read in full.
 * Replaying a request is harmless (it only expires a cache): the time window is enough.
 * The secret is never logged nor echoed.
 */

export const TIMESTAMP_WINDOW_SECONDS = 300;
export const MAX_TAGS = 200;
export const TAG_PATTERN = /^[a-z0-9:_-]{1,80}$/;
/** C27: 200 tags of 80 characters weigh about 17 KB; anything above 64 KB is refused unread. */
export const MAX_BODY_BYTES = 64 * 1024;

const SIGNATURE_PATTERN = /^[0-9a-f]{64}$/;
const TIMESTAMP_PATTERN = /^[0-9]{1,12}$/;

export type RevalidateDependencies = {
  /** REVALIDATE_SECRET; empty or missing means that every request is refused. */
  secret: string | undefined;
  /** Expires one cache tag (`revalidateTag` in Next). */
  revalidate: (tag: string) => void;
  /** Current time in Unix seconds (tests). */
  now?: () => number;
};

/** Lowercase hex HMAC-SHA256 of `timestamp + "." + body`. */
export function signRevalidation(secret: string, timestamp: string, rawBody: string) {
  return createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
}

/** Constant-time comparison, after checking the lengths (timingSafeEqual throws otherwise). */
export function isValidSignature(secret: string, timestamp: string, rawBody: string, signature: string) {
  if (!SIGNATURE_PATTERN.test(signature)) return false;
  const expected = Buffer.from(signRevalidation(secret, timestamp, rawBody), "utf8");
  const given = Buffer.from(signature, "utf8");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Timestamp in whole seconds, within ±300 s of now. */
export function isFreshTimestamp(timestamp: string, nowSeconds: number) {
  if (!TIMESTAMP_PATTERN.test(timestamp)) return false;
  return Math.abs(nowSeconds - Number(timestamp)) <= TIMESTAMP_WINDOW_SECONDS;
}

/** Tags of a valid body (1 to 200, each `^[a-z0-9:_-]{1,80}$`), deduplicated in order; else `null`. */
export function parseTags(rawBody: string): string[] | null {
  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return null;
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const tags = (body as { tags?: unknown }).tags;
  if (!Array.isArray(tags) || tags.length === 0 || tags.length > MAX_TAGS) return null;
  if (!tags.every((tag): tag is string => typeof tag === "string" && TAG_PATTERN.test(tag))) return null;
  return [...new Set(tags)];
}

/**
 * Raw body as text, or `null` as soon as it exceeds `limit` bytes: a declared `Content-Length`
 * above the limit is refused without reading, and a streamed body is cancelled at the first
 * chunk that crosses the limit, so that a large body is never buffered.
 */
export async function readBodyWithLimit(request: Request, limit = MAX_BODY_BYTES): Promise<string | null> {
  const declared = request.headers.get("content-length");
  if (declared !== null && (!/^[0-9]+$/.test(declared) || Number(declared) > limit)) return null;
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export async function handleRevalidate(request: Request, deps: RevalidateDependencies): Promise<Response> {
  const now = Math.floor(deps.now ? deps.now() : Date.now() / 1000);
  // The raw body is read before any parsing: the signature covers it byte for byte.
  const rawBody = await readBodyWithLimit(request);
  if (rawBody === null) return json(413, { error: "payload_too_large" });
  const timestamp = request.headers.get("x-wc-timestamp") ?? "";
  const signature = request.headers.get("x-wc-signature") ?? "";
  const secret = deps.secret ?? "";

  if (secret === "" || !isFreshTimestamp(timestamp, now) || !isValidSignature(secret, timestamp, rawBody, signature)) {
    return json(401, { error: "unauthorized" });
  }

  const tags = parseTags(rawBody);
  if (tags === null) return json(422, { error: "invalid_tags" });

  tags.forEach((tag) => deps.revalidate(tag));
  return json(200, { revalidated: tags, now });
}

/**
 * Expires a tag immediately from a Route Handler: `revalidateTag(tag)` in Next 15.5,
 * `revalidateTag(tag, { expire: 0 })` from Next 16 (§7.3, point 4).
 */
export function tagExpirer(nextMajor: number, revalidateTag: (tag: string, profile?: { expire: number }) => void) {
  return nextMajor >= 16 ? (tag: string) => revalidateTag(tag, { expire: 0 }) : (tag: string) => revalidateTag(tag);
}
