import { defineConfig } from "@playwright/test";

/**
 * Edit-mode coverage (ARCHITECTURE §13, step 7): `npm run test:edit`. It needs a running front
 * (production build) and its backend, given only by the WC_EDIT_* variables of
 * `tests/edit/coverage.spec.ts`; without them the test is skipped.
 */
export default defineConfig({
  testDir: "tests/edit",
  outputDir: ".playwright/edit-results",
  fullyParallel: true,
  workers: 4,
  retries: 0,
  timeout: 120_000,
  reporter: [["list"]],
  use: { viewport: { width: 1280, height: 800 }, locale: "fr-FR" },
});
