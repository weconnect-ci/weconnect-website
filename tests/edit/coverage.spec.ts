import { expect, test, type Page } from "@playwright/test";
import { SignJWT } from "jose";
import { FIELD_META, fieldMetaOf, type EditKey } from "@/lib/edit/registry.gen";
import { coverageRoutes, collectionFields, layoutExemptions, type CoverageRoute } from "./routes";

/**
 * Edit-mode coverage (ARCHITECTURE §13, step 7; §21, point 5). Every page is opened in edit mode
 * through `/api/draft` with a token signed for the test. The `data-edit` and `data-edit-item`
 * keys of the page are compared with the registry and with the published data of the page:
 * the test fails on a missing key or on an unknown one.
 *
 * Isolated from any `.env*` file: it only reads the variables below.
 *   WC_EDIT_BASE_URL       the front (production build), e.g. http://localhost:3100
 *   WC_EDIT_API_URL        the backend API the front reads, e.g. http://127.0.0.1:8090/api/v1
 *   WC_EDIT_API_TOKEN      a FRONT_API_TOKENS token of that backend
 *   WC_EDIT_PREVIEW_SECRET the PREVIEW_TOKEN_SECRET the front was started with
 */
const env = {
  base: process.env.WC_EDIT_BASE_URL,
  api: process.env.WC_EDIT_API_URL?.replace(/\/+$/, ""),
  token: process.env.WC_EDIT_API_TOKEN,
  secret: process.env.WC_EDIT_PREVIEW_SECRET,
};

test.skip(!env.base || !env.api || !env.token || !env.secret, "Variables WC_EDIT_* absentes : test de couverture ignoré.");

const CHANNEL = "Q291dmVydHVyZUR1TW9kZUVkaXRpb24";

async function previewToken(path: string) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ scope: "edit", cs: 1, ch: CHANNEL, path, jti: "coverage" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer("wc-backend")
    .setAudience("wc-front")
    .setSubject("1")
    .setIssuedAt(now)
    .setExpirationTime(now + 600)
    .sign(new TextEncoder().encode(env.secret));
}

type Section = { key: string; content: Record<string, unknown> };
type PageData = { sections: Section[]; collections: Record<string, ({ id: number } & Record<string, unknown>)[]>; relations: Record<string, unknown> };

async function pageData(page: string): Promise<PageData> {
  const response = await fetch(`${env.api}/pages/${page}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${env.token}` },
  });
  expect(response.ok, `GET /pages/${page}`).toBe(true);
  return (await response.json()).data;
}

/** Opens a path in edit mode and returns the keys found in the page. */
async function keysOf(page: Page, path: string) {
  const response = await page.goto(`${env.base}/api/draft?token=${await previewToken(path)}&path=${encodeURIComponent(path)}`);
  expect(response?.status(), path).toBeLessThan(500);
  await page.waitForLoadState("networkidle");
  return page.evaluate(() => ({
    fields: [...document.querySelectorAll("[data-edit]")].map((el) => el.getAttribute("data-edit") ?? ""),
    items: [...document.querySelectorAll("[data-edit-item]")].map((el) => el.getAttribute("data-edit-item") ?? ""),
  }));
}

const COLLECTIONS = new Set(Object.keys(FIELD_META).filter((k) => k.includes("#")).map((k) => k.split("#")[0]));

/** A key of the registry grammar (§8.1) that the registry knows. */
function isKnown(key: string) {
  if (/^@(event|achievement|gallery|free_page)#\d+$/.test(key)) return true;
  const item = /^([a-z_]+)#\d+$/.exec(key);
  if (item) return COLLECTIONS.has(item[1]);
  return fieldMetaOf(key as EditKey) !== undefined;
}

/** Fields of a section, from the registry (list items excluded). */
const sectionFields = (prefix: string) =>
  Object.keys(FIELD_META).filter((key) => key.startsWith(`${prefix}.`) && !key.slice(prefix.length + 1).includes("."));

/** Whether a field is shown by one of the keys found (§8.1 companions included). */
function covered(key: string, found: Set<string>, value: unknown) {
  if (found.has(key)) return true;
  const meta = FIELD_META[key];
  const prefix = key.slice(0, key.lastIndexOf("."));
  // Accent words are chosen on the words of their field.
  if (meta?.type === "accents" && meta.of) return found.has(`${prefix}.${meta.of}`);
  // A link target goes with its label (`button_href` with `button_label`).
  if (meta?.type === "link" && key.endsWith("_href")) return found.has(key.replace(/_href$/, "_label"));
  // A list: one of its items is shown, or it is empty.
  if (meta?.type === "list") return Array.isArray(value) && value.length === 0 ? true : [...found].some((k) => k.startsWith(`${key}.`));
  return false;
}

for (const route of coverageRoutes) {
  test(`couverture ${route.path}`, async ({ page }) => {
    const { fields, items } = await keysOf(page, route.path);
    const found = new Set([...fields, ...items]);

    // 1. No unknown key.
    const unknown = [...found].filter((key) => !isKnown(key));
    expect(unknown, `clés inconnues sur ${route.path}`).toEqual([]);

    // 2. Every zone of the page is annotated.
    const missing = await missingKeys(route, found);
    expect(missing, `clés manquantes sur ${route.path}`).toEqual([]);
  });
}

async function missingKeys(route: CoverageRoute, found: Set<string>) {
  const data = await pageData(route.page);
  const missing: string[] = [];
  const exempt = new Set(route.exempt ? Object.keys(route.exempt) : []);
  // Zones shown only with some data (a list, a site, a LinkedIn profile): exempt otherwise.
  for (const [key, reason] of Object.entries(route.when ?? {})) if (reason(data) !== null) exempt.add(key);

  for (const section of data.sections) {
    if (route.sections && !route.sections.includes(section.key)) continue;
    const prefix = `${route.page}.${section.key}`;
    for (const key of sectionFields(prefix)) {
      if (exempt.has(key) || exempt.has(prefix)) continue;
      if (!covered(key, found, section.content[key.slice(prefix.length + 1)])) missing.push(key);
    }
    if (exempt.has(prefix)) continue;
    for (const { collection, fields, item = true, ids, optional = [] } of collectionFields[prefix] ?? []) {
      const rows = (data.collections[collection] ?? []).filter((row) => !ids || ids(section.content).includes(row.id));
      for (const row of rows) {
        const itemKey = `${collection}#${row.id}`;
        if (item && !found.has(itemKey)) missing.push(itemKey);
        for (const field of fields) {
          const key = `${itemKey}.${field}`;
          const value = (row as Record<string, unknown>)[field];
          if (exempt.has(`${collection}#.${field}`)) continue;
          if (optional.includes(field) && (value === null || value === "")) continue;
          if (!found.has(key) && !(Array.isArray(value) && (value.length === 0 || [...found].some((k) => k.startsWith(`${key}.`))))) {
            missing.push(key);
          }
        }
      }
    }
  }
  for (const key of route.extra ?? []) if (!found.has(key)) missing.push(key);
  return missing;
}

test("couverture des éléments communs (layout et réglages), menu mobile compris", async ({ page }) => {
  // The common zones are checked once, across every page and the open mobile menu.
  const layoutKeys = new Set<string>();
  for (const route of coverageRoutes) (await keysOf(page, route.path)).fields.forEach((key) => layoutKeys.add(key));
  await page.setViewportSize({ width: 375, height: 812 });
  (await keysOf(page, "/")).fields.forEach((key) => layoutKeys.add(key));
  await page.locator(".menu-toggle").click();
  await page.waitForTimeout(1200);
  const open = await page.evaluate(() => [...document.querySelectorAll("[data-edit]")].map((el) => el.getAttribute("data-edit") ?? ""));
  open.forEach((key) => layoutKeys.add(key));

  const expected = Object.keys(FIELD_META).filter(
    (key) => /^layout\.(header|footer|ui|payments)\.[a-z_]+$/.test(key) || /^settings\.(contact\.(phone_display|email|city)|identity\.tagline)$/.test(key),
  );
  const missing = expected.filter((key) => !layoutKeys.has(key) && !(key in layoutExemptions));
  expect(missing, "clés communes manquantes").toEqual([]);
});
