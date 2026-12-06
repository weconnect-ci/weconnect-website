import { expect, test, type Page, type Route } from "@playwright/test";

/**
 * Dues journeys with the fake Jèko driver (ARCHITECTURE §13 step 11, contract backend F10 §7,
 * F15 for C97):
 * - a member finds their dues, sees the recap « appel · frais de transaction · total » and the
 *   total in the button, pays through Jèko's (fake) page, gets the receipt with the same total,
 *   then finds the payment again on `/cotisation/verifier`;
 * - the errors of `/cotisation`: empty fields, unknown member (404), network, too many tries (429),
 *   a due that can no longer be paid (409), a total over the Mobile Money ceiling (409).
 *
 * Variables (all required, otherwise skipped):
 * - WC_JOURNEY_BASE_URL: the front, « http://localhost:3001 »;
 * - WC_JOURNEY_DUES_CODE: code (WCM-…) of an active member with at least one open due that can be
 *   paid online;
 * - WC_JOURNEY_DUES_PHONE: the phone recorded on that member.
 *
 * Each paid run settles one due: give a member with as many open dues as runs (one per project),
 * or the paid journey is skipped once nothing is left to pay. `/dues/lookup` allows 5 tries a
 * minute: only the paid journey and the 404 reach it, the other errors are answered by the browser.
 */
const base = process.env.WC_JOURNEY_BASE_URL;
const code = process.env.WC_JOURNEY_DUES_CODE;
const phone = process.env.WC_JOURNEY_DUES_PHONE;

test.skip(!base || !code || !phone, "WC_JOURNEY_* variables not set");

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Expose-Headers": "Retry-After" };
const json = (route: Route, status: number, body: unknown, headers: Record<string, string> = {}) =>
  route.fulfill({ status, headers: { ...cors, ...headers }, contentType: "application/json", body: JSON.stringify(body) });

/** One open due, as `/dues/lookup` gives it: the answer of the routed errors. */
const fakeLookup = {
  data: {
    member: { first_name: "Awa" },
    currency: "XOF",
    dues: [
      {
        id: 999_999,
        campaign: { title: "Cotisation de parcours", due_date: "2026-12-31" },
        amount_due: 20_000,
        amount_paid: 5_000,
        remaining: 15_000,
        amount: 15_000,
        transaction_fee: 229,
        total: 15_229,
        status: "partial",
        payable_online: true,
      },
    ],
  },
};

/**
 * The page, once hydrated: before that, a click would submit the form natively. On the dev server,
 * « networkidle » comes up to a few hundred ms before hydration: wait for React on the form too.
 */
async function open(page: Page, path: string) {
  await page.goto(`${base}${path}`);
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => {
    const form = document.querySelector("form.register-form");
    return form !== null && Object.keys(form).some((key) => key.startsWith("__react"));
  });
}

async function lookup(page: Page, memberCode: string, memberPhone: string) {
  await open(page, "/cotisation");
  const form = page.locator("form.dues-lookup");
  await expect(form).toBeVisible();
  await form.locator("#dues-member_code").fill(memberCode);
  await form.locator("#dues-phone").fill(memberPhone);
  await form.locator(".register-submit").click();
}

test("dues paid: Jèko (fake), the receipt, then the payment found again by its reference", async ({ page }) => {
  await lookup(page, code!, phone!);
  const found = page.locator(".dues-found");
  await expect(found).toBeVisible({ timeout: 30_000 });
  // No amount field anywhere (C74, Q15): the server charges the rest of the due.
  await expect(page.locator('input[name="amount"], input[type="number"]')).toHaveCount(0);

  const methods = found.locator(".pay-methods");
  test.skip((await methods.count()) === 0, "no due left to pay online for WC_JOURNEY_DUES_CODE");

  await methods.locator(".pay-method", { hasText: "Wave" }).click();
  await found.locator(".check-field.is-consent").click();

  // C97: the total of the recap (the rest of the due, plus the transaction fee) is in the button.
  const summary = found.locator(".pay-summary");
  await expect(summary).toBeVisible();
  const withFee = (await summary.locator(".pay-summary-line").count()) > 0;
  const total = (await summary.locator(withFee ? ".pay-summary-line.is-total dd" : ".pay-summary-amount").innerText()).trim();
  await expect(found.locator(".register-submit")).toContainText(total);
  await found.locator(".register-submit").click();

  await page.waitForURL(/\/jeko-fake\//, { timeout: 30_000 });
  await page.getByRole("button", { name: "Payer" }).click();

  await page.waitForURL(/\/paiement\/retour\?ref=WCP-/, { timeout: 30_000 });
  const reference = new URL(page.url()).searchParams.get("ref")!;
  await expect(page.locator(".pay-return.is-success")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".pay-return-facts .is-amount")).toHaveText(total);
  // A due has no ticket: the receipt is the only document.
  const receipt = page.locator(".pay-return-actions a");
  await expect(receipt).toHaveCount(1);
  const response = await page.request.get((await receipt.getAttribute("href"))!);
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("application/pdf");

  await open(page, "/cotisation/verifier");
  await page.locator("#verify-reference").fill(reference);
  await page.locator(".verify .register-submit").click();
  const card = page.locator(".verify-card");
  await expect(card).toHaveCount(1, { timeout: 30_000 });
  await expect(card).toHaveClass(/is-success/);
  await expect(card).toContainText(reference);
  await expect(card).toContainText("Wave");
});

test("empty fields land on their field, without a request", async ({ page }) => {
  let calls = 0;
  await page.route("**/dues/lookup", (route) => {
    calls += 1;
    return route.abort();
  });
  await open(page, "/cotisation");
  const form = page.locator("form.dues-lookup");
  await form.locator(".register-submit").click();
  await expect(form.locator('[aria-invalid="true"]')).toHaveCount(2);
  await expect(form.locator("#dues-member_code")).toBeFocused();
  expect(calls).toBe(0);
});

test("unknown member: a wrong phone gives the same message as a wrong code", async ({ page }) => {
  await lookup(page, code!, "+2250700000009");
  await expect(page.locator("form.dues-lookup .form-error")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".dues-found")).toHaveCount(0);
});

test("network failure and too many tries: told in the brand tone, form kept", async ({ page }) => {
  await page.route("**/dues/lookup", (route) => route.abort());
  await lookup(page, "WCM-AAAAAA", "+2250700000000");
  const error = page.locator("form.dues-lookup .form-error");
  await expect(error).toBeVisible();
  const network = (await error.textContent()) ?? "";

  await page.unroute("**/dues/lookup");
  await page.route("**/dues/lookup", (route) => json(route, 429, { message: "Too Many Attempts.", code: "too_many_requests" }, { "Retry-After": "42" }));
  await page.locator("form.dues-lookup .register-submit").click();
  await expect(error).toContainText("42");
  expect(await error.textContent()).not.toBe(network);
  await expect(page.locator("#dues-member_code")).toHaveValue("WCM-AAAAAA");
});

test("a due paid or closed meanwhile (409): told, and the dues read again", async ({ page }) => {
  let lookups = 0;
  await page.route("**/dues/lookup", (route) => {
    lookups += 1;
    return json(route, 200, fakeLookup);
  });
  await page.route("**/dues/pay", (route) => json(route, 409, { message: "Due not payable.", code: "due_not_payable" }));
  await lookup(page, "WCM-AAAAAA", "+2250700000000");
  const found = page.locator(".dues-found");
  await expect(found).toBeVisible();
  await expect(found).toContainText("Cotisation de parcours");

  // Method and consent are checked before any request.
  await found.locator(".register-submit").click();
  await expect(found.locator(".field-error")).toHaveCount(2);

  await found.locator(".pay-method", { hasText: "Orange" }).click();
  await found.locator(".check-field.is-consent").click();
  await found.locator(".register-submit").click();
  await expect(found.locator(".form-error")).toBeVisible();
  await expect.poll(() => lookups).toBe(2);
  await expect(page).toHaveURL(/\/cotisation$/);
});

test("recap of the payment step: the API's amounts, the total in the button (C97)", async ({ page }) => {
  await page.route("**/dues/lookup", (route) => json(route, 200, fakeLookup));
  await lookup(page, "WCM-AAAAAA", "+2250700000000");
  const found = page.locator(".dues-found");
  const lines = found.locator(".pay-summary-line");
  await expect(lines).toHaveCount(3);
  await expect(lines.nth(0)).toContainText("Cotisation de parcours");
  await expect(lines.nth(0).locator("dd")).toHaveText(/^15\s000\sF\sCFA$/);
  await expect(lines.nth(1).locator("dd")).toHaveText(/^229\sF\sCFA$/);
  await expect(lines.nth(2).locator("dd")).toHaveText(/^15\s229\sF\sCFA$/);
  await expect(found.locator(".register-submit")).toContainText(/15\s229\sF\sCFA/);
});

test("a total over the Mobile Money ceiling (409 amount_above_limit): its own message, the due no longer payable online", async ({ page }) => {
  let code = "due_not_payable";
  let lookups = 0;
  await page.route("**/dues/lookup", (route) => {
    lookups += 1;
    // Read again after the second refusal: over the ceiling, the due is no longer payable online.
    const payable = lookups < 3;
    return json(route, 200, { data: { ...fakeLookup.data, dues: fakeLookup.data.dues.map((d) => ({ ...d, payable_online: payable })) } });
  });
  await page.route("**/dues/pay", (route) => json(route, 409, { message: "API", code }));
  await lookup(page, "WCM-AAAAAA", "+2250700000000");
  const found = page.locator(".dues-found");
  await found.locator(".pay-method", { hasText: "Wave" }).click();
  await found.locator(".check-field.is-consent").click();

  await found.locator(".register-submit").click();
  const error = found.locator(".form-error");
  await expect(error).toBeVisible();
  const notPayable = (await error.innerText()).trim();
  await expect.poll(() => lookups).toBe(2);

  code = "amount_above_limit";
  await found.locator(".register-submit").click();
  await expect(error).not.toHaveText(notPayable);
  await expect.poll(() => lookups).toBe(3);
  await expect(found.locator(".pay-methods")).toHaveCount(0);
  await expect(found.locator(".dues-card-note")).toBeVisible();
  await expect(error).toBeVisible();
});
