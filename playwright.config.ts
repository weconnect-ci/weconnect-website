import path from "node:path";
import { defineConfig } from "@playwright/test";

/**
 * Visual parity: full-page captures of every route at 375 and 1280 px, compared pixel by pixel.
 *
 * The site must be served from a production build (the dev overlay changes the pixels):
 *   NEXT_DIST_DIR=.next-build npm run build
 *   npm run test:visual:reference   # writes the reference captures
 *   npm run test:visual             # compares against them
 *
 * The captures live outside the repository (WC_CAPTURES_DIR, by default the sibling docs folder).
 * Diffs of a failed comparison are written to .playwright/results.
 */
const port = Number(process.env.WC_VISUAL_PORT ?? 3100);
const distDir = process.env.WC_VISUAL_DIST_DIR ?? ".next-build";
const capturesDir = path.resolve(
  process.env.WC_CAPTURES_DIR ?? path.join(__dirname, "..", "docs", "design", "captures-reference"),
);

export default defineConfig({
  testDir: "tests/visual",
  outputDir: ".playwright/results",
  snapshotPathTemplate: `${capturesDir}/{arg}{ext}`,
  updateSnapshots: "none",
  fullyParallel: true,
  workers: 4,
  retries: 0,
  timeout: 180_000,
  reporter: [["list"], ["html", { outputFolder: ".playwright/report", open: "never" }]],
  expect: {
    timeout: 60_000,
    toHaveScreenshot: {
      // Strict parity: a single differing pixel fails the comparison.
      maxDiffPixels: 0,
      threshold: 0,
      animations: "disabled",
      caret: "hide",
      scale: "css",
      stylePath: path.join(__dirname, "tests", "visual", "freeze.css"),
    },
  },
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    deviceScaleFactor: 1,
    locale: "fr-FR",
    timezoneId: "Africa/Abidjan",
    colorScheme: "light",
  },
  projects: [
    { name: "375", use: { viewport: { width: 375, height: 812 } } },
    { name: "1280", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `npx next start --port ${port} --hostname 127.0.0.1`,
    env: { NEXT_DIST_DIR: distDir, NEXT_TELEMETRY_DISABLED: "1" },
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
