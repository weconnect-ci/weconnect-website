/**
 * Messages of `/cotisation` (contract backend F10 §7, C97), kept apart from the form so that they
 * are unit tested.
 */
import type { BrowserResult } from "@/lib/api/browser";
import { fillTemplate } from "@/lib/format";
import type { LayoutErrors } from "@/lib/types";

type Failure = Extract<BrowserResult<unknown>, { ok: false }>;

/**
 * Message of a refused `dues/lookup` or `dues/pay` (§21 rule 11): one per status, in the brand
 * tone, from the registry. A 409 is `due_not_payable`, or `amount_above_limit` when the total is
 * over the Mobile Money ceiling (C97).
 */
export function duesError(result: Failure, errors: LayoutErrors, notFound: string): string {
  switch (result.status) {
    case 0:
      return errors.network_error;
    case 404:
      return notFound;
    case 409:
      return result.error?.code === "amount_above_limit" ? errors.amount_above_limit : errors.due_not_payable;
    case 422:
      return errors.validation_failed;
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
