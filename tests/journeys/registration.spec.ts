import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * Registration journeys with the fake Jèko driver (contract backend F9 §5, F8 §7.1):
 * - a paid registration, through Jèko's (fake) page, to the confirmed payment and its ticket;
 * - a free registration, confirmed on the event page with its ticket;
 * - a reservation that expired before its payment.
 *
 * Variables (all required, otherwise skipped):
 * - WC_JOURNEY_BASE_URL: the front, « http://localhost:3001 »;
 * - WC_JOURNEY_PAID_EVENT: slug of an upcoming event, internal registration, a paid tariff open
 *   to everyone;
 * - WC_JOURNEY_FREE_EVENT: slug of an upcoming event, internal registration, a free tariff;
 * - WC_JOURNEY_EXPIRED_PAYMENT: reference (WCP-…) of a payment whose reservation expired.
 */
const base = process.env.WC_JOURNEY_BASE_URL;
const paidEvent = process.env.WC_JOURNEY_PAID_EVENT;
const freeEvent = process.env.WC_JOURNEY_FREE_EVENT;
const expiredPayment = process.env.WC_JOURNEY_EXPIRED_PAYMENT;

test.skip(!base || !paidEvent || !freeEvent || !expiredPayment, "WC_JOURNEY_* variables not set");

const photo = path.join(__dirname, "portrait.jpg");

/** A new address for each run: one active ticket per e-mail and per event. */
const email = (label: string) => `parcours.${label}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.test`;

async function fillIdentity(page: Page, label: string) {
  const form = page.locator("#inscription form");
  await form.locator("#reg-first_name").fill("Awa");
  await form.locator("#reg-last_name").fill("Parcours");
  await form.locator("#reg-email").fill(email(label));
  await form.locator("#reg-phone").fill("+2250700000000");
  await form.locator('input[type="file"][name="photo"]').setInputFiles(photo);
  await expect(form.locator(".photo-field-preview img")).toBeVisible();
  await form.locator(".check-field.is-consent").click();
}

test("paid registration: Jèko (fake), then the confirmed payment and its ticket", async ({ page }) => {
  await page.goto(`${base}/evenements/${paidEvent}#inscription`);
  const form = page.locator("#inscription form");
  await expect(form).toBeVisible();

  // A paid tariff open to everyone, then a method that goes through Jèko's page (Wave).
  const paid = form.locator(".ticket-option:not(.is-off)").filter({ hasNotText: "Gratuit" }).first();
  await paid.click();
  await fillIdentity(page, "payant");
  await form.locator(".pay-method", { hasText: "Wave" }).click();
  await form.locator(".register-submit").click();

  await page.waitForURL(/\/jeko-fake\//, { timeout: 30_000 });
  await page.getByRole("button", { name: "Payer" }).click();

  await page.waitForURL(/\/paiement\/retour\?ref=WCP-/, { timeout: 30_000 });
  await expect(page.locator(".pay-return.is-success")).toBeVisible({ timeout: 30_000 });
  const ticket = page.locator(".pay-return-actions a").first();
  await expect(ticket).toHaveAttribute("href", /.+/);
  const response = await page.request.get((await ticket.getAttribute("href"))!);
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

test("free registration: confirmed on the event page, ticket to download", async ({ page }) => {
  await page.goto(`${base}/evenements/${freeEvent}#inscription`);
  const form = page.locator("#inscription form");
  await expect(form).toBeVisible();

  await form.locator(".ticket-option:not(.is-off)", { hasText: "Gratuit" }).first().click();
  await expect(form.locator(".pay-methods")).toHaveCount(0);
  await fillIdentity(page, "gratuit");
  await form.locator(".register-submit").click();

  const done = page.locator(".register-done");
  await expect(done).toBeVisible({ timeout: 30_000 });
  const ticket = done.locator("a[download]");
  await expect(ticket).toBeVisible();
  const response = await page.request.get((await ticket.getAttribute("href"))!);
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

test("expired reservation: the payment page says so and offers no payment", async ({ page }) => {
  await page.goto(`${base}/paiement/retour?ref=${expiredPayment}`);
  await expect(page.locator(".pay-return.is-expired")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".pay-retry")).toHaveCount(0);
});

test("errors land on their field, without a request", async ({ page }) => {
  await page.goto(`${base}/evenements/${paidEvent}#inscription`);
  const form = page.locator("#inscription form");
  await expect(form).toBeVisible();
  await form.locator(".register-submit").click();
  await expect(form.locator(".form-error")).toBeVisible();
  await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
});
