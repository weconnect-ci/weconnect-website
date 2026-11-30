import { defineConfig } from "@playwright/test";

/**
 * Unit tests (no browser, no server): `npm run test:unit`.
 * They reuse the Playwright runner already installed for the visual parity, with its TypeScript
 * support and the `@/` paths of tsconfig.json.
 */
export default defineConfig({
  testDir: "tests/unit",
  outputDir: ".playwright/unit-results",
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
});
