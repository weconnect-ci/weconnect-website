import { defineConfig } from "@playwright/test";

/**
 * Registration and dues journeys (ARCHITECTURE §13 steps 9 and 11): `npm run test:journeys`. They
 * run against a front and a backend whose Jèko driver is `fake` (never the real Jèko), given only
 * by the WC_JOURNEY_* variables of `tests/journeys/registration.spec.ts` and `dues.spec.ts`;
 * without them the tests are skipped. They create registrations and pay dues: point them at a test
 * database, never at production.
 */
export default defineConfig({
  testDir: "tests/journeys",
  outputDir: ".playwright/journeys-results",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  reporter: [["list"]],
  use: { locale: "fr-FR", timezoneId: "Africa/Abidjan" },
  projects: [
    { name: "375", use: { viewport: { width: 375, height: 812 } } },
    { name: "1280", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
