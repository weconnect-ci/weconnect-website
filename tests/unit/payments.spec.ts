import { expect, test } from "@playwright/test";
import type { ApiError } from "@/lib/api/browser";
import { duesError } from "@/lib/dues";
import { paymentAmounts, showsFeeHint } from "@/lib/payments";
import type { LayoutErrors } from "@/lib/types";

/**
 * Transaction fees paid by the payer (C97, contract backend F15 §4): the site shows the amounts of
 * the API and never computes a fee; « + frais de transaction » follows a paid price only when the
 * option is on; a total over the Mobile Money ceiling has its own message on `/cotisation`.
 */

test("« + frais de transaction » follows a paid price only when the payer pays a fee", () => {
  const on = { enabled: true };
  const off = { enabled: false };
  expect(showsFeeHint(on, { price: 5000, transaction_fee: 77 })).toBe(true);
  expect(showsFeeHint(off, { price: 5000, transaction_fee: 77 })).toBe(false);
  // Free tariff, or a rate of 0: the price alone.
  expect(showsFeeHint(on, { price: 0, transaction_fee: 0 })).toBe(false);
  expect(showsFeeHint(on, { price: 5000, transaction_fee: 0 })).toBe(false);
});

test("the amounts are the API's, without any formula; an API before C97 has no fee", () => {
  expect(paymentAmounts(5000, 77, 5077)).toEqual({ base: 5000, fee: 77, total: 5077 });
  // Whatever the API says, even a total the site could not derive from a rate.
  expect(paymentAmounts(1000, 16, 1016)).toEqual({ base: 1000, fee: 16, total: 1016 });
  expect(paymentAmounts(6000, undefined, undefined)).toEqual({ base: 6000, fee: 0, total: 6000 });
  expect(paymentAmounts(6000, null, null)).toEqual({ base: 6000, fee: 0, total: 6000 });
});

const errors = {
  validation_failed: "Vérifie les champs signalés.",
  too_many_requests: "Trop de tentatives : réessaie dans {seconds} secondes.",
  payment_provider_unavailable: "Le paiement est indisponible.",
  payments_disabled: "Le paiement en ligne est fermé.",
  registration_closed: "Les inscriptions sont fermées.",
  sold_out: "C’est complet.",
  ticket_unavailable: "Ce billet n’est plus disponible.",
  already_registered: "Tu es déjà inscrit·e.",
  ineligible: "Ce billet est réservé.",
  retry_not_allowed: "Ce paiement ne peut plus être relancé.",
  due_not_payable: "Cette échéance n’est pas payable.",
  amount_above_limit: "Ce montant dépasse le plafond d’un paiement Mobile Money.",
  network_error: "La connexion a échoué.",
} satisfies LayoutErrors;

const failure = (status: number, code: ApiError["code"] | null = null, retryAfter: number | null = null) => ({
  ok: false as const,
  status,
  error: code ? { message: "API", code } : null,
  retryAfter,
});

test("/cotisation: each refusal has its message, a total over the ceiling included (C97)", () => {
  expect(duesError(failure(409, "amount_above_limit"), errors, "Introuvable")).toBe(errors.amount_above_limit);
  expect(duesError(failure(409, "due_not_payable"), errors, "Introuvable")).toBe(errors.due_not_payable);
  expect(duesError(failure(404, "member_not_found"), errors, "Introuvable")).toBe("Introuvable");
  expect(duesError(failure(0), errors, "Introuvable")).toBe(errors.network_error);
  expect(duesError(failure(429, "too_many_requests", 30), errors, "Introuvable")).toBe("Trop de tentatives : réessaie dans 30 secondes.");
  expect(duesError(failure(502, "payment_provider_unavailable"), errors, "Introuvable")).toBe(errors.payment_provider_unavailable);
  expect(duesError(failure(503, "payments_disabled"), errors, "Introuvable")).toBe(errors.payments_disabled);
});
