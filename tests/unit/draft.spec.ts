import { expect, test } from "@playwright/test";
import { SignJWT } from "jose";
import { handleDraft, handleDraftDisable } from "@/lib/edit/draft";
import { adminOrigin, frameAncestors, isPreviewRequest, securityHeaders } from "@/lib/edit/frame-policy";
import { isSafePreviewPath, verifyPreviewToken } from "@/lib/edit/preview-token";

/** ARCHITECTURE §8.3 and §8.5: preview token, /api/draft, /api/draft/disable, frame policy. */

const SECRET = "secret-de-test-local-pour-les-jetons-d-apercu";
const NOW = new Date("2026-11-30T12:00:00Z");
const now = Math.floor(NOW.getTime() / 1000);
const CHANNEL = "Qm9uam91ciBXZS5Db25uZWN0";

type Claims = Record<string, unknown>;

async function sign(claims: Claims = {}, { secret = SECRET, alg = "HS256" }: { secret?: string; alg?: string } = {}) {
  const payload = { sub: 12, scope: "edit", cs: 31, ch: CHANNEL, path: "/a-propos", jti: "01JXTEST", ...claims };
  const { iss = "wc-backend", aud = "wc-front", iat = now - 60, exp = now + 840, ...rest } = payload as Claims;
  const jwt = new SignJWT(rest).setProtectedHeader({ alg });
  if (iss !== null) jwt.setIssuer(iss as string);
  if (aud !== null) jwt.setAudience(aud as string);
  if (iat !== null) jwt.setIssuedAt(iat as number);
  if (exp !== null) jwt.setExpirationTime(exp as number);
  return jwt.sign(new TextEncoder().encode(secret));
}

async function draft(params: Record<string, string>, options: { secret?: string } = { secret: SECRET }) {
  const { secret } = options;
  let enabled = 0;
  const url = new URL("https://weconnect.test/api/draft");
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  const response = await handleDraft(url, { secret, now: () => NOW, enableDraftMode: async () => void enabled++ });
  return { response, enabled, body: await response.clone().text() };
}

test("a valid token enables draft mode, sets the cookie for its remaining life and redirects (307)", async () => {
  const token = await sign();
  const { response, enabled } = await draft({ token, path: "/communaute" });
  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe("/communaute");
  expect(enabled).toBe(1);
  const cookie = response.headers.get("set-cookie") ?? "";
  expect(cookie).toBe(`wc_preview=${token}; Path=/; Max-Age=840; HttpOnly; Secure; SameSite=None`);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("referrer-policy")).toBe("no-referrer");
});

test("without a path, the path of the token is used", async () => {
  const { response } = await draft({ token: await sign({ path: "/evenements" }) });
  expect(response.headers.get("location")).toBe("/evenements");
});

test("an invalid token gets a 401 page without detail, no draft mode and no cookie", async () => {
  const valid = await sign();
  const cases: Record<string, string> = {
    "autre secret": await sign({}, { secret: "un-autre-secret-de-test-tout-aussi-long" }),
    "HS512": await sign({}, { alg: "HS512" }),
    "signature modifiée": `${valid.slice(0, -2)}${valid.endsWith("AA") ? "BB" : "AA"}`,
    "charge modifiée": valid.replace(/\.[^.]+\./, `.${Buffer.from(JSON.stringify({ sub: 1, scope: "edit" })).toString("base64url")}.`),
    "non signé": `${Buffer.from('{"alg":"none"}').toString("base64url")}.${valid.split(".")[1]}.`,
    "vide": "",
    "trop long": "a".repeat(5000),
  };
  for (const [name, token] of Object.entries(cases)) {
    const { response, enabled, body } = await draft({ token, path: "/" });
    expect(response.status, name).toBe(401);
    expect(enabled, name).toBe(0);
    expect(response.headers.get("set-cookie"), name).toBeNull();
    expect(body, name).not.toContain(token.slice(0, 20) || "\u0000");
    expect(body, name).not.toMatch(/signature|expir|audience|issuer/i);
  }
});

test("checks the issuer and the audience", async () => {
  for (const claims of [{ iss: "wc-admin" }, { iss: null }, { aud: "wc-other" }, { aud: null }, { aud: "wc-backend" }]) {
    const { response, enabled } = await draft({ token: await sign(claims), path: "/" });
    expect(response.status, JSON.stringify(claims)).toBe(401);
    expect(enabled).toBe(0);
  }
});

test("refuses an expired token, a token without exp, longer than 15 minutes or issued in the future", async () => {
  const cases = [
    { exp: now - 1, iat: now - 600 },
    { exp: now, iat: now - 600 },
    { exp: null },
    { iat: null },
    { iat: now - 10, exp: now + 900 },
    { iat: now + 600, exp: now + 800 },
  ];
  for (const claims of cases) {
    const { response } = await draft({ token: await sign(claims), path: "/" });
    expect(response.status, JSON.stringify(claims)).toBe(401);
  }
  // Exactly 15 minutes is accepted.
  expect((await draft({ token: await sign({ iat: now - 1, exp: now + 899 }), path: "/" })).response.status).toBe(307);
});

test("refuses a token without the claims the site relies on", async () => {
  for (const claims of [{ scope: "admin" }, { scope: null }, { ch: "court" }, { ch: "a b c d e f g h i j k l m n" }, { cs: "31" }, { sub: "" }, { path: "//evil.test" }]) {
    const { response } = await draft({ token: await sign(claims), path: "/" });
    expect(response.status, JSON.stringify(claims)).toBe(401);
  }
});

test("refuses every token when PREVIEW_TOKEN_SECRET is missing or shorter than 32 characters", async () => {
  const token = await sign();
  for (const secret of [undefined, ""]) expect((await draft({ token, path: "/" }, { secret })).response.status).toBe(401);
  // Shorter than 32 characters: the backend disables the preview, the site refuses it as well.
  const short = "trente-et-un-caracteres-pile-ok";
  expect(short).toHaveLength(31);
  expect((await draft({ token: await sign({}, { secret: short }), path: "/" }, { secret: short })).response.status).toBe(401);
});

test("refuses a trapped path with 400, before enabling draft mode", async () => {
  const token = await sign();
  const trapped = [
    "//evil.test",
    "//evil.test/a-propos",
    "/\\evil.test",
    "\\\\evil.test",
    "https://evil.test",
    "javascript:alert(1)",
    "evenements",
    " /a-propos",
    "/a propos",
    "/\tevil.test",
    "/a\r\nSet-Cookie: x=1",
    "/\u0000",
    "",
    `/${"a".repeat(300)}`,
  ];
  for (const path of trapped) {
    const { response, enabled } = await draft({ token, path });
    expect(response.status, JSON.stringify(path)).toBe(400);
    expect(enabled, JSON.stringify(path)).toBe(0);
    expect(response.headers.get("location")).toBeNull();
  }
  for (const path of ["/", "/a-propos", "/evenements/gala-2027?vue=1#programme", "/%2F%2Fevil.test", "/https://evil.test"]) {
    expect(isSafePreviewPath(path), path).toBe(true);
  }
});

test("an expired but authentic token gives its channel back (to tell the admin), a forged one does not", async () => {
  const expired = await verifyPreviewToken(await sign({ iat: now - 1000, exp: now - 100 }), SECRET, NOW);
  expect(expired).toEqual({ ok: false, reason: "expired", claims: expect.objectContaining({ ch: CHANNEL, scope: "edit" }) });
  const forged = await verifyPreviewToken(await sign({ iat: now - 1000, exp: now - 100 }, { secret: "un-autre-secret-de-test-tout-aussi-long" }), SECRET, NOW);
  expect(forged).toEqual({ ok: false, reason: "invalid" });
  const otherAudience = await verifyPreviewToken(await sign({ aud: "wc-other", iat: now - 1000, exp: now - 100 }), SECRET, NOW);
  expect(otherAudience).toEqual({ ok: false, reason: "invalid" });
});

test("/api/draft/disable disables draft mode, deletes the cookie and redirects to a safe path", async () => {
  for (const [path, location] of [["/communaute", "/communaute"], ["//evil.test", "/"], ["https://evil.test", "/"], [null, "/"]] as const) {
    let disabled = 0;
    const url = new URL("https://weconnect.test/api/draft/disable");
    if (path !== null) url.searchParams.set("path", path);
    const response = await handleDraftDisable(url, { disableDraftMode: async () => void disabled++ });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(location);
    expect(response.headers.get("set-cookie")).toBe("wc_preview=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None");
    expect(disabled).toBe(1);
  }
});

test("frame-ancestors only allows the site itself and the exact admin origin (§8.5)", () => {
  expect(frameAncestors("https://admin.weconnect.test")).toBe("frame-ancestors 'self' https://admin.weconnect.test");
  expect(frameAncestors("http://localhost:8090")).toBe("frame-ancestors 'self' http://localhost:8090");
  expect(adminOrigin("https://admin.weconnect.test/")).toBe("https://admin.weconnect.test");
  for (const value of [undefined, "", "*", "'none'", "https://admin.test/path", "https://a.test https://evil.test", "https://a.test;script-src *", "javascript:alert(1)", "https://user@admin.test", "HTTPS://ADMIN.TEST", "ftp://admin.test"]) {
    expect(frameAncestors(value), String(value)).toBe("frame-ancestors 'self'");
  }
});

test("a preview request also gets noindex and no-store", () => {
  expect(isPreviewRequest(["__prerender_bypass"])).toBe(true);
  expect(isPreviewRequest(["wc_preview"])).toBe(true);
  expect(isPreviewRequest(["autre"])).toBe(false);
  expect(securityHeaders("https://admin.test", true)).toEqual({
    "Content-Security-Policy": "frame-ancestors 'self' https://admin.test",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
    "Permissions-Policy": "camera=(), geolocation=()",
    "X-Robots-Tag": "noindex",
    "Cache-Control": "no-store",
  });
  expect(securityHeaders("https://admin.test", false)).toEqual({
    "Content-Security-Policy": "frame-ancestors 'self' https://admin.test",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
    "Permissions-Policy": "camera=(), geolocation=()",
  });
});

test("every response gets the security headers of §11.9, without breaking frame-ancestors", () => {
  for (const pathname of ["/", "/cotisation", "/cotisation/verifier", "/paiement/retour", "/api/revalidate"]) {
    const headers = securityHeaders("https://admin.test", false, pathname);
    expect(headers["Content-Security-Policy"], pathname).toBe("frame-ancestors 'self' https://admin.test");
    expect(headers["Referrer-Policy"], pathname).toBe("strict-origin-when-cross-origin");
    expect(headers["X-Content-Type-Options"], pathname).toBe("nosniff");
    expect(headers["Permissions-Policy"], pathname).toBe("camera=(), geolocation=()");
    expect(headers["X-Frame-Options"], pathname).toBeUndefined();
  }
  // The draft routes keep their own « no-referrer » (the preview token is in their address).
  for (const pathname of ["/api/draft", "/api/draft/disable"]) {
    const headers = securityHeaders("https://admin.test", true, pathname);
    expect(headers["Referrer-Policy"], pathname).toBeUndefined();
    expect(headers["X-Content-Type-Options"], pathname).toBe("nosniff");
    expect(headers["Content-Security-Policy"], pathname).toBe("frame-ancestors 'self' https://admin.test");
  }
});
