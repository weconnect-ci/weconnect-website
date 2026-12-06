/**
 * States of `/paiement/retour` (contract backend F8 §7.1, C94), kept apart from the component so
 * that they are unit tested: which state a payment shows, whether « Réessayer » is offered, and the
 * message of a refused retry.
 */
import type { BrowserResult } from "@/lib/api/browser";
import type { components } from "@/lib/api/schema";
import { fillTemplate } from "@/lib/format";
import type { LayoutErrors } from "@/lib/types";

export type PaymentStatus = components["schemas"]["PaymentStatusResource"];
export type PaymentView = "loading" | "pending" | "success" | "failed" | "abandoned" | "expired" | "not_found";
type Failure = Extract<BrowserResult<unknown>, { ok: false }>;

/**
 * The state shown for a payment. The page proves nothing: only the API says whether it is paid.
 * An attempt released by `abandon` (Jèko's `issue=error`, C94) is « Paiement non abouti » unless
 * Jèko says it is paid, also when Jèko did not answer (payment still pending, registration
 * released: F14 §5). Otherwise a reservation past its `expires_at`, or an expired registration,
 * is « Réservation expirée » unless the payment succeeded.
 */
export function viewOf(status: PaymentStatus, now: number, released: boolean): PaymentView {
  if (status.status === "success") return "success";
  // A membership due released by abandon only closes its payment: no place to speak of.
  if (released && (status.status !== "pending" || status.registration?.status === "expired")) return status.registration !== null ? "abandoned" : "failed";
  const expired =
    status.registration?.status === "expired" || (status.expires_at !== null && Date.parse(status.expires_at) <= now);
  if (expired) return "expired";
  return status.status === "pending" ? "pending" : "failed";
}

/**
 * « Réessayer » : when the API allows it, and for an event attempt that is released or expired
 * (C94: the backend reactivates it if a place is left, otherwise a 409 says why). A membership due
 * keeps `retry_allowed` only.
 */
export function retryOffered(status: PaymentStatus, view: PaymentView): boolean {
  if (view !== "failed" && view !== "abandoned" && view !== "expired") return false;
  return status.retry_allowed || (status.registration !== null && view !== "failed");
}

/**
 * 409 codes of `retry` that end the attempt (C94): the message stays, the form is not offered
 * again. `amount_above_limit` (C97): the total is over the Mobile Money ceiling whatever the method.
 */
const RETRY_CLOSED = new Set([
  "sold_out",
  "already_registered",
  "retry_not_allowed",
  "registration_closed",
  "ticket_unavailable",
  "amount_above_limit",
]);

export function retryClosedBy(result: Failure): boolean {
  return result.status === 409 && RETRY_CLOSED.has(result.error?.code ?? "retry_not_allowed");
}

/** Message of a failed `retry` (§21 rule 11): one per error code, in the brand tone, from the registry. */
export function retryError(result: Failure, errors: LayoutErrors): string {
  switch (result.status) {
    case 0:
      return errors.network_error;
    case 409:
      // C94: an expired attempt is reactivated if a place is left, otherwise one reason per code.
      switch (result.error?.code) {
        case "sold_out":
          return errors.sold_out;
        case "already_registered":
          return errors.already_registered;
        case "registration_closed":
          return errors.registration_closed;
        case "ticket_unavailable":
          return errors.ticket_unavailable;
        case "amount_above_limit":
          return errors.amount_above_limit;
        default:
          return errors.retry_not_allowed;
      }
    case 422:
      return result.error?.message ?? errors.validation_failed;
    case 429:
      return fillTemplate(errors.too_many_requests, { seconds: result.retryAfter ?? 60 });
    case 502:
      return errors.payment_provider_unavailable;
    case 503:
      return errors.payments_disabled;
    default:
      return result.error?.message ?? errors.network_error;
  }
}
