import { expect, test } from "@playwright/test";
import type { ApiError } from "@/lib/api/browser";
import { retryClosedBy, retryError, retryOffered, viewOf, type PaymentStatus } from "@/lib/payment-return";
import type { LayoutErrors } from "@/lib/types";

/**
 * `/paiement/retour` after C94: an attempt released by `abandon` (Jèko's `issue=error`) is
 * « Paiement non abouti » with « Réessayer », « Réessayer » stays on « Réservation expirée », and
 * each 409 of `retry` has its own message, read from the registry (`layout.errors`), including
 * `amount_above_limit` (C97).
 */

const NOW = Date.parse("2026-12-04T10:00:00Z");

const status = (overrides: Partial<PaymentStatus> = {}): PaymentStatus => ({
  reference: "WCP-ABCDEFGH23",
  status: "failed",
  amount: 5077,
  base_amount: 5000,
  transaction_fee: 77,
  total: 5077,
  currency: "XOF",
  payment_method: "wave",
  payable: { type: "registration", label: "Afterwork des alumni" },
  registration: { reference: "WCR-ABCDEFGH23", status: "pending_payment" },
  retry_allowed: false,
  expires_at: "2026-12-04T10:20:00Z",
  documents: { ticket_url: null, receipt_url: null },
  ...overrides,
});

const errors = {
  validation_failed: "Vérifie les champs signalés.",
  too_many_requests: "Trop de tentatives : réessaie dans {seconds} secondes.",
  payment_provider_unavailable: "Le paiement est indisponible.",
  payments_disabled: "Le paiement en ligne est fermé.",
  registration_closed: "Les inscriptions sont fermées pour cet événement.",
  sold_out: "C’est complet : il n’y a plus de place.",
  ticket_unavailable: "Ce billet n’est plus disponible. Choisis-en un autre.",
  already_registered: "Tu es déjà inscrit·e à cet événement : ton billet t’a été envoyé par e-mail.",
  ineligible: "Ce billet est réservé.",
  retry_not_allowed: "Ce paiement ne peut plus être relancé.",
  due_not_payable: "Cette échéance n’est pas payable.",
  amount_above_limit: "Ce montant dépasse le plafond d’un paiement Mobile Money.",
  network_error: "La connexion a échoué. Vérifie ton réseau, puis réessaie.",
} satisfies LayoutErrors;

const conflict = (code: ApiError["code"]) => ({ ok: false as const, status: 409, error: { message: "API", code }, retryAfter: null });

test("an attempt released by abandon is « non abouti », even with an expired registration", () => {
  const released = status({ status: "cancelled", registration: { reference: "WCR-ABCDEFGH23", status: "expired" } });
  expect(viewOf(released, NOW, true)).toBe("abandoned");
  expect(viewOf(released, NOW, false)).toBe("expired");
  expect(viewOf(status({ status: "success" }), NOW, true)).toBe("success");
  expect(viewOf(status({ status: "pending" }), NOW, true)).toBe("pending");
  // Jèko did not answer: the payment stays pending, the place is released all the same (F14 §5).
  expect(viewOf(status({ status: "pending", registration: { reference: "WCR-ABCDEFGH23", status: "expired" } }), NOW, true)).toBe("abandoned");
});

test("without abandon, the reservation past its deadline is « expirée »", () => {
  expect(viewOf(status({ expires_at: "2026-12-04T09:59:00Z" }), NOW, false)).toBe("expired");
  expect(viewOf(status({ status: "pending" }), NOW, false)).toBe("pending");
  expect(viewOf(status(), NOW, false)).toBe("failed");
});

test("« Réessayer » is offered on a released or expired event attempt, dues keep retry_allowed", () => {
  const expired = status({ registration: { reference: "WCR-ABCDEFGH23", status: "expired" } });
  expect(retryOffered(expired, "abandoned")).toBe(true);
  expect(retryOffered(expired, "expired")).toBe(true);
  expect(retryOffered(status({ retry_allowed: true }), "failed")).toBe(true);
  expect(retryOffered(status(), "failed")).toBe(false);
  expect(retryOffered(status({ retry_allowed: true }), "pending")).toBe(false);
  expect(retryOffered(status({ retry_allowed: true, status: "success" }), "success")).toBe(false);

  const due = status({ payable: { type: "membership_due", label: "Cotisation 2026" }, registration: null, expires_at: null });
  expect(viewOf(due, NOW, true)).toBe("failed");
  expect(retryOffered(due, "failed")).toBe(false);
  expect(retryOffered({ ...due, retry_allowed: true }, "failed")).toBe(true);
});

test("each 409 of retry has its own message from the registry, and closes the form", () => {
  expect(retryError(conflict("sold_out"), errors)).toBe(errors.sold_out);
  expect(retryError(conflict("already_registered"), errors)).toBe(errors.already_registered);
  expect(retryError(conflict("retry_not_allowed"), errors)).toBe(errors.retry_not_allowed);
  expect(retryError(conflict("registration_closed"), errors)).toBe(errors.registration_closed);
  expect(retryError(conflict("ineligible"), errors)).toBe(errors.retry_not_allowed);
  for (const code of ["sold_out", "already_registered", "retry_not_allowed"] as const) expect(retryClosedBy(conflict(code))).toBe(true);
});

test("a total over the Mobile Money ceiling has its own message and closes the retry (C97)", () => {
  expect(retryError(conflict("amount_above_limit"), errors)).toBe(errors.amount_above_limit);
  expect(retryClosedBy(conflict("amount_above_limit"))).toBe(true);
});

test("network, 429, 502 and 503 keep the form open with their message", () => {
  const failure = (status: number, retryAfter: number | null = null) => ({ ok: false as const, status, error: null, retryAfter });
  expect(retryError(failure(0), errors)).toBe(errors.network_error);
  expect(retryError(failure(429, 42), errors)).toBe("Trop de tentatives : réessaie dans 42 secondes.");
  expect(retryError(failure(502), errors)).toBe(errors.payment_provider_unavailable);
  expect(retryError(failure(503), errors)).toBe(errors.payments_disabled);
  for (const status of [0, 429, 502, 503]) expect(retryClosedBy(failure(status))).toBe(false);
});
