import { expect, test, type Frame, type Page } from "@playwright/test";
import { SignJWT } from "jose";

/**
 * The editor bridge in a real browser (ARCHITECTURE §8.4, §8.6). A fake admin page is served on
 * the admin origin (intercepted by Playwright) and frames the site through `/api/draft`.
 *
 *   WC_EDIT_BASE_URL, WC_EDIT_PREVIEW_SECRET (see coverage.spec.ts)
 *   WC_EDIT_ADMIN_ORIGIN   the WC_ADMIN_ORIGIN the front was started with, e.g. http://localhost:8090
 */
const base = process.env.WC_EDIT_BASE_URL;
const secret = process.env.WC_EDIT_PREVIEW_SECRET;
const admin = process.env.WC_EDIT_ADMIN_ORIGIN;

test.skip(!base || !secret || !admin, "Variables WC_EDIT_* absentes : test du pont ignoré.");

// The fake admin page is served by Playwright, without an address of its own: Chromium's local
// network checks would block the frame to the local site. A real admin is a real server.
test.use({ launchOptions: { args: ["--disable-features=LocalNetworkAccessChecks"] } });

const CHANNEL = "UG9udERlTGVkaXRldXJFbkRpcmVjdA";
const front = () => new URL(base as string).origin;

async function token(path: string, ttl = 600) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ scope: "edit", cs: 1, ch: CHANNEL, path, jti: "bridge" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer("wc-backend")
    .setAudience("wc-front")
    .setSubject("1")
    .setIssuedAt(now)
    .setExpirationTime(now + ttl)
    .sign(new TextEncoder().encode(secret));
}

/** Opens the fake admin, which frames `path` in edit mode and records every message it gets. */
async function openEditor(page: Page, path: string, ttl?: number): Promise<Frame> {
  const src = `${base}/api/draft?token=${await token(path, ttl)}&path=${encodeURIComponent(path)}`;
  await page.route(`${admin}/__editeur`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html><body style="margin:0">
        <iframe id="site" src="${src}" style="width:1280px;height:780px;border:0"></iframe>
        <script>
          window.received = [];
          addEventListener("message", (event) => {
            if (event.origin === ${JSON.stringify(front())}) window.received.push(event.data);
          });
          window.send = (type, payload, overrides = {}) =>
            document.getElementById("site").contentWindow.postMessage(
              { ns: "wc-edit", v: 1, ch: ${JSON.stringify(CHANNEL)}, type, payload, ...overrides },
              ${JSON.stringify(front())},
            );
        </script>
      </body></html>`,
    }),
  );
  await page.goto(`${admin}/__editeur`);
  await expect.poll(() => received(page, "ready"), { timeout: 30_000 }).toHaveLength(1);
  const frame = page.frame({ url: (url) => url.origin === front() });
  if (!frame) throw new Error("cadre du site introuvable");
  return frame;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const received = (page: Page, type: string): Promise<any[]> =>
  page.evaluate((t) => (window as unknown as { received: { type: string }[] }).received.filter((m) => m.type === t), type);

const send = (page: Page, type: string, payload: unknown = {}, overrides: Record<string, unknown> = {}) =>
  page.evaluate(([t, p, o]) => (window as unknown as { send: (...a: unknown[]) => void }).send(t, p, o), [type, payload, overrides] as const);

test("ready, init, apply, revert: the site shows the live value as text, never as HTML", async ({ page }) => {
  const frame = await openEditor(page, "/");
  const [ready] = (await received(page, "ready")) as { ch: string; payload: { path: string; registryHash: string; keys: string[] } }[];
  expect(ready.ch).toBe(CHANNEL);
  expect(ready.payload.path).toBe("/");
  expect(ready.payload.registryHash).toMatch(/^sha256:[0-9a-f]{64}$/);
  expect(ready.payload.keys).toEqual(expect.arrayContaining(["home.hero.title", "home.cta.button_href", "specialties#1"]));

  const title = frame.locator('[data-edit="home.hero.title"]');
  const original = (await title.innerText()).replace(/\s+/g, " ").trim();

  // Before the handshake, nothing is applied.
  await send(page, "apply", { key: "home.hero.title", value: "Trop tôt" });
  await page.waitForTimeout(300);
  await expect(title).not.toContainText("Trop tôt");

  await send(page, "init", { mode: "edit" });
  await send(page, "apply", { key: "home.hero.title", value: "Un titre <img src=x onerror=alert(1)> en direct" });
  await expect(title).toContainText("Un titre <img src=x onerror=alert(1)> en direct");
  await expect(title.locator("img")).toHaveCount(0);

  // Another channel, an unknown key, a dangerous link: ignored.
  await send(page, "apply", { key: "home.hero.title", value: "Mauvais canal" }, { ch: "QXV0cmVDYW5hbERlVGVzdExvY2FsZQ" });
  await send(page, "apply", { key: "home.cta.button_href", value: "javascript:alert(1)" });
  await page.waitForTimeout(300);
  await expect(title).not.toContainText("Mauvais canal");
  await expect(frame.locator("a.cta-orb")).toHaveAttribute("href", "/rejoindre");

  await send(page, "revert", { key: "home.hero.title" });
  await expect(title).toContainText(original.split(" ")[0]);
  await expect(title).not.toContainText("en direct");
});

test("clicks select a zone (capture, no navigation) and highlight frames it without moving the layout", async ({ page }) => {
  const frame = await openEditor(page, "/a-propos");
  await send(page, "init", { mode: "edit" });

  const link = frame.locator('[data-edit="about.cta.button_label"]');
  // Position in the document (the highlight scrolls the page): the outline must not move anything.
  const vision = frame.locator('[data-edit="about.vision.text"]');
  const placement = () =>
    vision.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, top: r.top + window.scrollY, w: r.width, h: r.height };
    });
  const before = await placement();
  await link.click();
  await expect.poll(() => received(page, "select")).toHaveLength(1);
  const [select] = (await received(page, "select")) as { payload: { key: string; kind: string; rect: { w: number } } }[];
  expect(select.payload).toMatchObject({ key: "about.cta.button_label", kind: "field" });
  expect(select.payload.rect.w).toBeGreaterThan(0);
  expect(new URL(frame.url()).pathname).toBe("/a-propos");

  await frame.locator('[data-edit-item^="values#"]').first().click({ position: { x: 5, y: 5 } });
  await expect.poll(async () => (await received(page, "select")).length).toBe(2);
  expect(((await received(page, "select")) as { payload: { kind: string } }[])[1].payload.kind).toBe("item");

  await send(page, "highlight", { key: "about.vision.text" });
  await expect(vision).toHaveAttribute("data-edit-state", "selected");
  expect(await placement()).toEqual(before);

  // Navigation mode: clicks follow the links again.
  await send(page, "mode", { editing: false });
  await frame.locator('.nav-desktop a[href="/communaute"]').click();
  await expect.poll(() => received(page, "navigate")).toHaveLength(1);
  expect(((await received(page, "navigate")) as { payload: { path: string } }[])[0].payload.path).toBe("/communaute");
  await expect.poll(() => received(page, "ready")).toHaveLength(2);
});

test("an expired preview shows « Aperçu expiré » and tells the admin", async ({ page }) => {
  // A token of 8 seconds: the page opens in preview, then the token runs out while it is open.
  const frame = await openEditor(page, "/", 8);
  await send(page, "init", { mode: "edit" });
  await expect(frame.locator(".preview-bar")).toBeVisible();
  await expect.poll(() => received(page, "expired"), { timeout: 20_000 }).toHaveLength(1);
  await expect(frame.locator(".preview-bar")).toContainText("Aperçu expiré");
});

test("only the admin origin may frame the site", async ({ request }) => {
  const response = await request.get(`${base}/`);
  expect(response.headers()["content-security-policy"]).toBe(`frame-ancestors 'self' ${admin}`);
  expect(response.headers()["x-frame-options"]).toBeUndefined();
});
