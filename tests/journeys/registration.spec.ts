import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * Registration journeys with the fake Jèko driver (contract backend F9 §5, F8 §7.1, F14 for C94,
 * F15 for C97):
 * - a paid registration: the tariff with « + frais de transaction », the recap of the payment step
 *   and its total in the button, Jèko's (fake) page, then the same total on the confirmed payment
 *   and its ticket;
 * - a total over the Mobile Money ceiling (409 `amount_above_limit`): its own message;
 * - a payment refused on Jèko's page: the attempt is released at once (`abandon`), the same
 *   e-mail registers again and pays (C94);
 * - a free registration, confirmed on the event page with its ticket;
 * - a reservation that expired before its payment: « Réessayer » reactivates it (C94);
 * - « Réessayer » on an expired reservation of a full event: « complet », no form any more.
 *
 * Variables (the first four required, otherwise skipped):
 * - WC_JOURNEY_BASE_URL: the front, « http://localhost:3001 »;
 * - WC_JOURNEY_PAID_EVENT: slug of an upcoming event, internal registration, a paid tariff open
 *   to everyone, at least two places left;
 * - WC_JOURNEY_FREE_EVENT: slug of an upcoming event, internal registration, a free tariff;
 * - WC_JOURNEY_EXPIRED_PAYMENT: reference (WCP-…) of a payment whose reservation expired, on an
 *   event with a place left. « Réessayer » pays it: give one per project, « WCP-…,WCP-… » (375,
 *   then 1280), new ones for each run;
 * - WC_JOURNEY_SOLD_OUT_PAYMENT (optional): reference of a payment whose reservation expired, on
 *   an event that is now full.
 */
const base = process.env.WC_JOURNEY_BASE_URL;
const paidEvent = process.env.WC_JOURNEY_PAID_EVENT;
const freeEvent = process.env.WC_JOURNEY_FREE_EVENT;
const expiredPayment = process.env.WC_JOURNEY_EXPIRED_PAYMENT;
const soldOutPayment = process.env.WC_JOURNEY_SOLD_OUT_PAYMENT;

test.skip(!base || !paidEvent || !freeEvent || !expiredPayment, "WC_JOURNEY_* variables not set");

const photo = path.join(__dirname, "portrait.jpg");

/** A new address for each run: one active ticket per e-mail and per event. */
const email = (label: string) => `parcours.${label}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.test`;

async function fillIdentity(page: Page, address: string) {
  const form = page.locator("#inscription form");
  await form.locator("#reg-first_name").fill("Awa");
  await form.locator("#reg-last_name").fill("Parcours");
  await form.locator("#reg-email").fill(address);
  await form.locator("#reg-phone").fill("+2250700000000");
  await form.locator('input[type="file"][name="photo"]').setInputFiles(photo);
  await expect(form.locator(".photo-field-preview img")).toBeVisible();
  await form.locator(".check-field.is-consent").click();
}

test("paid registration: recap and total, Jèko (fake), then the confirmed payment and its ticket", async ({ page }) => {
  await page.goto(`${base}/evenements/${paidEvent}#inscription`);
  const form = page.locator("#inscription form");
  await expect(form).toBeVisible();

  // A paid tariff open to everyone, then a method that goes through Jèko's page (Wave).
  const paid = form.locator(".ticket-option:not(.is-off)").filter({ hasNotText: "Gratuit" }).first();
  await paid.click();
  await fillIdentity(page, email("payant"));
  await form.locator(".pay-method", { hasText: "Wave" }).click();

  // C97: the recap of the API's amounts; with transaction fees, « + frais de transaction » after
  // the price, the tariff, the fee and the total; the total in the button either way.
  const summary = form.locator(".pay-summary");
  await expect(summary).toBeVisible();
  const withFee = (await summary.locator(".pay-summary-line").count()) > 0;
  if (withFee) {
    await expect(summary.locator(".pay-summary-line")).toHaveCount(3);
    await expect(paid.locator(".ticket-option-fee")).toHaveCount(1);
  }
  const total = (await summary.locator(withFee ? ".pay-summary-line.is-total dd" : ".pay-summary-amount").innerText()).trim();
  expect(total).toMatch(/^\d[\d\s]*\sF\sCFA$/);
  await expect(form.locator(".register-submit")).toContainText(total);
  await form.locator(".register-submit").click();

  await page.waitForURL(/\/jeko-fake\//, { timeout: 30_000 });
  await page.getByRole("button", { name: "Payer" }).click();

  await page.waitForURL(/\/paiement\/retour\?ref=WCP-/, { timeout: 30_000 });
  await expect(page.locator(".pay-return.is-success")).toBeVisible({ timeout: 30_000 });
  // The amount paid is the total of the recap, then its detail with the fee.
  await expect(page.locator(".pay-return-facts .is-amount")).toHaveText(total);
  await expect(page.locator(".pay-return-facts .is-split")).toHaveCount(withFee ? 1 : 0);
  const ticket = page.locator(".pay-return-actions a").first();
  await expect(ticket).toHaveAttribute("href", /.+/);
  const response = await page.request.get((await ticket.getAttribute("href"))!);
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

/** A paid tariff open to everyone, Wave (Jèko's page), then the fake Jèko's answer. */
async function payOnJeko(page: Page, address: string, outcome: "Payer" | "Refuser le paiement") {
  await page.goto(`${base}/evenements/${paidEvent}#inscription`);
  const form = page.locator("#inscription form");
  await expect(form).toBeVisible();
  await form.locator(".ticket-option:not(.is-off)").filter({ hasNotText: "Gratuit" }).first().click();
  await fillIdentity(page, address);
  await form.locator(".pay-method", { hasText: "Wave" }).click();
  await form.locator(".register-submit").click();
  await page.waitForURL(/\/jeko-fake\//, { timeout: 30_000 });
  await page.getByRole("button", { name: outcome }).click();
}

test("refused payment: released at once, the same e-mail registers again and pays (C94)", async ({ page }) => {
  const address = email("abandon");
  await payOnJeko(page, address, "Refuser le paiement");

  // Jèko's errorUrl (issue=error): « Paiement non abouti » with « Réessayer », without waiting.
  await page.waitForURL(/\/paiement\/retour\?ref=WCP-.*issue=error/, { timeout: 30_000 });
  await expect(page.locator(".pay-return.is-abandoned")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".pay-retry")).toBeVisible();

  // The e-mail is free again: a new registration goes through, to the confirmed payment.
  await payOnJeko(page, address, "Payer");
  await page.waitForURL(/\/paiement\/retour\?ref=WCP-/, { timeout: 30_000 });
  await expect(page.locator(".pay-return.is-success")).toBeVisible({ timeout: 30_000 });
});

test("free registration: confirmed on the event page, ticket to download", async ({ page }) => {
  await page.goto(`${base}/evenements/${freeEvent}#inscription`);
  const form = page.locator("#inscription form");
  await expect(form).toBeVisible();

  await form.locator(".ticket-option:not(.is-off)", { hasText: "Gratuit" }).first().click();
  await expect(form.locator(".pay-methods")).toHaveCount(0);
  await fillIdentity(page, email("gratuit"));
  await form.locator(".register-submit").click();

  const done = page.locator(".register-done");
  await expect(done).toBeVisible({ timeout: 30_000 });
  const ticket = done.locator("a[download]");
  await expect(ticket).toBeVisible();
  const response = await page.request.get((await ticket.getAttribute("href"))!);
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

test("expired reservation: « Réessayer » reactivates it while a place is left (C94)", async ({ page }, testInfo) => {
  const references = (expiredPayment ?? "").split(",").map((reference) => reference.trim());
  const reference = references[testInfo.project.name === "1280" ? 1 : 0] ?? references[0];
  await page.goto(`${base}/paiement/retour?ref=${reference}`);
  await expect(page.locator(".pay-return.is-expired")).toBeVisible({ timeout: 30_000 });
  const retry = page.locator(".pay-retry");
  await expect(retry).toBeVisible();
  await retry.locator(".pay-method", { hasText: "Wave" }).click();
  await retry.locator('button[type="submit"]').click();
  await page.waitForURL(/\/jeko-fake\//, { timeout: 30_000 });
  await page.getByRole("button", { name: "Payer" }).click();
  await expect(page.locator(".pay-return.is-success")).toBeVisible({ timeout: 30_000 });
});

test("expired reservation of a full event: « Réessayer » says it is full (C94)", async ({ page }) => {
  test.skip(!soldOutPayment, "WC_JOURNEY_SOLD_OUT_PAYMENT not set");
  await page.goto(`${base}/paiement/retour?ref=${soldOutPayment}`);
  await expect(page.locator(".pay-return.is-expired")).toBeVisible({ timeout: 30_000 });
  const retry = page.locator(".pay-retry");
  await retry.locator(".pay-method", { hasText: "Wave" }).click();
  await retry.locator('button[type="submit"]').click();
  await expect(page.locator(".pay-retry-closed")).toBeVisible({ timeout: 30_000 });
  await expect(retry).toHaveCount(0);
});

test("a total over the Mobile Money ceiling (409 amount_above_limit): its own message, the form kept (C97)", async ({ page }) => {
  let code = "registration_closed";
  await page.route("**/events/*/registrations", (route) =>
    route.fulfill({
      status: 409,
      headers: { "Access-Control-Allow-Origin": "*" },
      contentType: "application/json",
      body: JSON.stringify({ message: "API", code }),
    }),
  );
  await page.goto(`${base}/evenements/${paidEvent}#inscription`);
  const form = page.locator("#inscription form");
  await expect(form).toBeVisible();
  await form.locator(".ticket-option:not(.is-off)").filter({ hasNotText: "Gratuit" }).first().click();
  await fillIdentity(page, email("plafond"));
  await form.locator(".pay-method", { hasText: "Wave" }).click();

  await form.locator(".register-submit").click();
  const error = form.locator(".form-error");
  await expect(error).toBeVisible();
  const closed = (await error.innerText()).trim();

  code = "amount_above_limit";
  await form.locator(".register-submit").click();
  await expect(error).not.toHaveText(closed);
  await expect(error).not.toBeEmpty();
  await expect(form.locator(".register-submit")).toBeEnabled();
});

test("errors land on their field, without a request", async ({ page }) => {
  await page.goto(`${base}/evenements/${paidEvent}#inscription`);
  const form = page.locator("#inscription form");
  await expect(form).toBeVisible();
  await form.locator(".register-submit").click();
  await expect(form.locator(".form-error")).toBeVisible();
  await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
});
