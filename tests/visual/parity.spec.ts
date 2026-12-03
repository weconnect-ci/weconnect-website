import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type TestInfo } from "@playwright/test";
import { acceptedChanges } from "./accepted-changes";
import { visualPages } from "./pages";
import { headSnapshot, prepareForCapture, settle, textSnapshot } from "./stabilize";

/**
 * Two captures per page and width:
 * - `{page}--{width}--sans-photos.png`: photos masked, every other pixel compared;
 * - `{page}--{width}.png`: every pixel. Since the switch to the API the photos are the WebP
 *   variants of the backend (§21, point 3): this capture is only compared with
 *   `WC_PARITY_PHOTOS=strict`.
 * Plus the visible text of the page and, once per page, its metadata. Metadata, sitemap and
 * robots are compared with the reference after the changes declared in `accepted-changes.ts`.
 * The elements added since the switch (`additions.css`) are hidden before the captures.
 */
const strictPhotos = process.env.WC_PARITY_PHOTOS === "strict";

const additions = path.join(__dirname, "additions.css");

/** Reference text file, with the declared changes applied. */
function reference(testInfo: TestInfo, name: string) {
  return acceptedChanges(name, readFileSync(testInfo.snapshotPath(name), "utf8"));
}

for (const visual of visualPages) {
  test(visual.name, async ({ page, request }, testInfo) => {
    const width = testInfo.project.name;
    await prepareForCapture(page);
    const response = await page.goto(visual.path);
    expect(response?.status()).toBe(visual.status ?? 200);
    await settle(page);
    await page.addStyleTag({ path: additions });

    if (strictPhotos) {
      await expect(page).toHaveScreenshot(`${visual.name}--${width}.png`, { fullPage: true });
    }
    await expect(page).toHaveScreenshot(`${visual.name}--${width}--sans-photos.png`, {
      fullPage: true,
      mask: [page.locator("img")],
    });
    expect(await textSnapshot(page)).toMatchSnapshot(`${visual.name}--${width}--texte.txt`);

    if (width === "1280") {
      const meta = `${visual.name}--meta.txt`;
      expect(acceptedChanges(meta, await headSnapshot(page))).toBe(reference(testInfo, meta));
      if (visual.name === "accueil") {
        for (const file of ["sitemap.xml", "robots.txt"]) {
          const name = `${file.replace(".", "-")}.txt`;
          const body = await (await request.get(`/${file}`)).text();
          expect(acceptedChanges(name, body)).toBe(reference(testInfo, name));
        }
      }
    }
  });
}

test("menu mobile ouvert", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "375", "Le menu plein écran n'existe qu'en mobile.");
  await prepareForCapture(page);
  await page.goto("/");
  await settle(page);
  await page.locator(".menu-toggle").click();
  await page.waitForTimeout(2000);
  await expect(page).toHaveScreenshot("menu-mobile--375.png");
});
