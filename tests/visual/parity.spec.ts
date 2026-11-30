import { expect, test } from "@playwright/test";
import { visualPages } from "./pages";
import { headSnapshot, prepareForCapture, settle, textSnapshot } from "./stabilize";

/**
 * Two captures per page and width:
 * - `{page}--{width}.png`: strict, every pixel;
 * - `{page}--{width}--sans-photos.png`: photos masked, for a comparison that tolerates a change of
 *   image format (WebP in F4) while still checking everything around them.
 * Plus the visible text of the page and, once per page, its metadata.
 */
for (const visual of visualPages) {
  test(visual.name, async ({ page, request }, testInfo) => {
    const width = testInfo.project.name;
    await prepareForCapture(page);
    const response = await page.goto(visual.path);
    expect(response?.status()).toBe(visual.status ?? 200);
    await settle(page);

    await expect(page).toHaveScreenshot(`${visual.name}--${width}.png`, { fullPage: true });
    await expect(page).toHaveScreenshot(`${visual.name}--${width}--sans-photos.png`, {
      fullPage: true,
      mask: [page.locator("img")],
    });
    expect(await textSnapshot(page)).toMatchSnapshot(`${visual.name}--${width}--texte.txt`);

    if (width === "1280") {
      expect(await headSnapshot(page)).toMatchSnapshot(`${visual.name}--meta.txt`);
      if (visual.name === "accueil") {
        for (const file of ["sitemap.xml", "robots.txt"]) {
          const body = await (await request.get(`/${file}`)).text();
          expect(body).toMatchSnapshot(`${file}.txt`);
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
