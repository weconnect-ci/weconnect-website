import { expect, test } from "@playwright/test";
import {
  handleRevalidate,
  isValidSignature,
  MAX_BODY_BYTES,
  MAX_TAGS,
  parseTags,
  readBodyWithLimit,
  signRevalidation,
  tagExpirer,
  TIMESTAMP_WINDOW_SECONDS,
} from "@/lib/revalidate";

/** ARCHITECTURE §7.3: signature over the raw body, ±300 s window, tag grammar, 401 / 422 / 200. */

const SECRET = "secret-de-test-local";
const NOW = 1_764_400_000;

function signedRequest(body: string, { timestamp = String(NOW), secret = SECRET, signature }: { timestamp?: string; secret?: string; signature?: string } = {}) {
  return new Request("http://localhost/api/revalidate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-WC-Timestamp": timestamp,
      "X-WC-Signature": signature ?? signRevalidation(secret, timestamp, body),
    },
    body,
  });
}

function call(request: Request, config: { secret: string | undefined } = { secret: SECRET }) {
  const revalidated: string[] = [];
  const response = handleRevalidate(request, { secret: config.secret, revalidate: (tag) => revalidated.push(tag), now: () => NOW });
  return { response, revalidated };
}

const body = JSON.stringify({ tags: ["page:home", "collection:faqs"], reason: "changeset:42" });

test("revalidates the tags of a signed request and answers 200 with the time", async () => {
  const { response, revalidated } = call(signedRequest(body));
  const result = await response;
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual({ revalidated: ["page:home", "collection:faqs"], now: NOW });
  expect(revalidated).toEqual(["page:home", "collection:faqs"]);
});

test("signs timestamp + '.' + raw body with HMAC-SHA256 in lowercase hex", () => {
  // Reference computed independently:
  // printf '1764400000.{"tags":["page:home"]}' | openssl dgst -sha256 -hmac secret
  expect(signRevalidation("secret", "1764400000", '{"tags":["page:home"]}')).toBe(
    "1d623c1ebcb6b876ae5f859ef596e44997af07c61d71cb1609598812f5cd79f0",
  );
});

test("refuses a wrong, truncated, uppercase or missing signature with 401", async () => {
  const good = signRevalidation(SECRET, String(NOW), body);
  for (const signature of ["0".repeat(64), good.slice(0, 63), good.toUpperCase(), "", `${good}00`]) {
    const { response, revalidated } = call(signedRequest(body, { signature }));
    expect((await response).status, signature).toBe(401);
    expect(revalidated).toEqual([]);
  }
});

test("refuses a request signed with another secret, or a body changed after signing", async () => {
  expect((await call(signedRequest(body, { secret: "autre-secret" })).response).status).toBe(401);
  const signature = signRevalidation(SECRET, String(NOW), body);
  const tampered = body.replace("page:home", "page:about");
  expect((await call(signedRequest(tampered, { signature })).response).status).toBe(401);
  // Whitespace is part of the raw body.
  expect((await call(signedRequest(`${body} `, { signature })).response).status).toBe(401);
});

test("accepts a timestamp at ±300 s and refuses one outside the window", async () => {
  for (const offset of [-TIMESTAMP_WINDOW_SECONDS, TIMESTAMP_WINDOW_SECONDS]) {
    expect((await call(signedRequest(body, { timestamp: String(NOW + offset) })).response).status).toBe(200);
  }
  for (const offset of [-TIMESTAMP_WINDOW_SECONDS - 1, TIMESTAMP_WINDOW_SECONDS + 1]) {
    expect((await call(signedRequest(body, { timestamp: String(NOW + offset) })).response).status).toBe(401);
  }
});

test("refuses a missing or malformed timestamp", async () => {
  for (const timestamp of ["", "abc", "1764400000.5", "-1764400000", `${NOW}000`]) {
    expect((await call(signedRequest(body, { timestamp })).response).status, timestamp).toBe(401);
  }
});

test("refuses everything when the secret is not configured", async () => {
  expect((await call(signedRequest(body, { secret: "" }), { secret: "" }).response).status).toBe(401);
  expect((await call(signedRequest(body), { secret: undefined }).response).status).toBe(401);
});

test("answers 422 to a signed request with invalid tags", async () => {
  const invalid = [
    "pas du json",
    JSON.stringify(["page:home"]),
    JSON.stringify({ reason: "sans tags" }),
    JSON.stringify({ tags: [] }),
    JSON.stringify({ tags: ["Page:Home"] }),
    JSON.stringify({ tags: ["page home"] }),
    JSON.stringify({ tags: ["page:home</script>"] }),
    JSON.stringify({ tags: ["a".repeat(81)] }),
    JSON.stringify({ tags: [42] }),
    JSON.stringify({ tags: Array.from({ length: MAX_TAGS + 1 }, (_, i) => `event:${i}`) }),
  ];
  for (const raw of invalid) {
    const { response, revalidated } = call(signedRequest(raw));
    expect((await response).status, raw.slice(0, 40)).toBe(422);
    expect(revalidated).toEqual([]);
  }
});

test("accepts the tag grammar ^[a-z0-9:_-]{1,80}$, up to 200 tags, deduplicated", () => {
  expect(parseTags(JSON.stringify({ tags: ["wc:all", "free-page:mentions-legales", "collection:mission_items", "a".repeat(80)] }))).toHaveLength(4);
  expect(parseTags(JSON.stringify({ tags: Array.from({ length: MAX_TAGS }, (_, i) => `event:${i}`) }))).toHaveLength(MAX_TAGS);
  expect(parseTags(JSON.stringify({ tags: ["site", "site", "sitemap"] }))).toEqual(["site", "sitemap"]);
});

test("compares signatures of different lengths without throwing", () => {
  expect(isValidSignature(SECRET, "1", "x", "abc")).toBe(false);
  expect(isValidSignature(SECRET, "1", "x", "é".repeat(32))).toBe(false);
});

test("never logs nor returns the secret", async () => {
  const calls: unknown[] = [];
  const original = { log: console.log, warn: console.warn, error: console.error, info: console.info };
  console.log = console.warn = console.error = console.info = (...args: unknown[]) => calls.push(args);
  try {
    const responses = [
      await call(signedRequest(body)).response,
      await call(signedRequest(body, { signature: "0".repeat(64) })).response,
      await call(signedRequest("{}")).response,
    ];
    for (const response of responses) expect(await response.text()).not.toContain(SECRET);
  } finally {
    Object.assign(console, original);
  }
  expect(calls).toEqual([]);
});

test("expires tags with revalidateTag(tag) in Next 15 and revalidateTag(tag, { expire: 0 }) from Next 16", () => {
  const seen: unknown[][] = [];
  const spy = (...args: unknown[]) => void seen.push(args);
  tagExpirer(15, spy)("page:home");
  tagExpirer(16, spy)("page:about");
  expect(seen).toEqual([["page:home"], ["page:about", { expire: 0 }]]);
});

test("refuses a body larger than 64 KB with 413, before reading it in full (C27)", async () => {
  // Exactly 64 KB, signed: accepted.
  const prefix = JSON.stringify({ tags: ["page:home"], reason: "" });
  const exact = prefix.replace('"reason":""', `"reason":"${"x".repeat(MAX_BODY_BYTES - prefix.length)}"`);
  expect(Buffer.byteLength(exact)).toBe(MAX_BODY_BYTES);
  expect((await call(signedRequest(exact)).response).status).toBe(200);

  // One byte more, signed: refused, nothing revalidated.
  const tooLarge = exact.replace('"reason":"', '"reason":"x');
  const refused = call(signedRequest(tooLarge));
  expect((await refused.response).status).toBe(413);
  expect(refused.revalidated).toEqual([]);

  // A declared Content-Length above the limit is refused without reading the body.
  let pulled = 0;
  const lying = new Request("http://localhost/api/revalidate", {
    method: "POST",
    headers: { "Content-Length": String(MAX_BODY_BYTES + 1) },
    body: new ReadableStream({ pull: (controller) => { pulled++; controller.enqueue(new Uint8Array(16)); } }),
    duplex: "half",
  } as RequestInit);
  expect((await call(lying).response).status).toBe(413);
  expect(pulled).toBeLessThanOrEqual(1);
});

test("stops reading a streamed body without Content-Length at the first chunk past 64 KB", async () => {
  let pulled = 0;
  const chunk = new Uint8Array(16 * 1024).fill(0x61);
  const endless = new ReadableStream<Uint8Array>({
    pull(controller) {
      pulled++;
      controller.enqueue(chunk);
    },
  });
  const request = new Request("http://localhost/api/revalidate", { method: "POST", body: endless, duplex: "half" } as RequestInit);
  expect(await readBodyWithLimit(request)).toBeNull();
  // 4 chunks reach 64 KB, the 5th crosses it; the stream may pre-pull one more at most.
  expect(pulled).toBeLessThanOrEqual(6);
  expect(await readBodyWithLimit(new Request("http://localhost/", { method: "POST", body: "court" }))).toBe("court");
});
