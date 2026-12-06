"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Editable } from "@/components/edit/Editable";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { browserRequest } from "@/lib/api/browser";
import type { components } from "@/lib/api/schema";
import { fillTemplate, formatFcfa } from "@/lib/format";
import { retryClosedBy, retryError, retryOffered, viewOf, type PaymentStatus, type PaymentView } from "@/lib/payment-return";
import { PAYMENT_METHODS, paymentAmounts, paymentMethod, type PaymentMethod } from "@/lib/payments";
import { PayMark } from "@/components/payments/PayMark";
import type { LayoutErrors, LayoutPayments, PageSections } from "@/lib/types";

type Status = PaymentStatus;
type Attempt = components["schemas"]["PaymentAttemptResource"];
type Content = PageSections["payment_return"]["states"];
type View = PaymentView;

/** §9.2 step 4: `status` every 2 s for 60 s, then « Vérifier maintenant » (`refresh`). */
const POLL_EVERY_MS = 2_000;
const POLL_FOR_MS = 60_000;
/** `abandon` shares the limit of `refresh` (6 a minute): one try every 10 s while it fails. */
const ABANDON_EVERY_MS = 10_000;

/**
 * `/paiement/retour?ref=WCP-…` (ARCHITECTURE §13 step 10, contract backend F8 §7.1): follows a
 * payment until Jèko's answer, then shows « Paiement confirmé » (ticket and receipt), « Paiement
 * échoué » (« Réessayer », with another method if wanted) or « Réservation expirée »
 * (« Réessayer » too: the backend reactivates the attempt if a place is left, C94). With MTN or
 * Moov (`moyen`, set by our own retry), the waiting screen asks to confirm on the phone.
 *
 * Back from Jèko with `issue=error`, the attempt is released at once (`abandon`, C94): the place
 * and the e-mail are free again, without waiting for the end of the reservation, and the page
 * says « Paiement non abouti » (`abandoned_*`) with « Réessayer ».
 *
 * The amount is the total the payer pays (C97); with transaction fees, the detail follows it
 * (« 3 000 F CFA + Frais de transaction 46 F CFA »), from the API.
 */
export function PaymentReturn({
  apiUrl,
  reference,
  method: initialMethod,
  abandon,
  content,
  errors,
  payments,
}: {
  /** WC_PUBLIC_API_URL, read at runtime by the page. */
  apiUrl: string;
  /** `null` when the address has no valid reference. */
  reference: string | null;
  /** Method of the attempt when our retry chose it (display only). */
  method: PaymentMethod | null;
  /** `issue=error` in the address: Jèko's error return, the attempt is released (`abandon`). */
  abandon: boolean;
  content: Content;
  errors: LayoutErrors;
  /** `layout.payments`: label of the transaction fee in the detail of the amount (C97). */
  payments: Pick<LayoutPayments, "fee_label">;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<Status | null>(null);
  const [view, setView] = useState<View>(reference ? "loading" : "not_found");
  /** What the loop asks the API: `abandon` first on Jèko's error return, then `status`. */
  const [mode, setMode] = useState<"abandon" | "status" | null>(reference ? (abandon ? "abandon" : "status") : null);
  /** `abandon` answered: a closed attempt is « Paiement non abouti », never « expirée ». */
  const [released, setReleased] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [checking, setChecking] = useState(false);
  const [offline, setOffline] = useState(false);
  const [method, setMethod] = useState<PaymentMethod | null>(initialMethod);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** A 409 of `retry` (complet, déjà inscrit·e, plus relançable): the message stays, not the form. */
  const [retryClosed, setRetryClosed] = useState(false);
  const closedRef = useRef<HTMLParagraphElement>(null);

  // The form (and its focused button) disappears: the focus moves to the message that replaces it.
  useEffect(() => {
    if (retryClosed) closedRef.current?.focus();
  }, [retryClosed]);

  const apply = useCallback((next: Status, isReleased: boolean) => {
    setStatus(next);
    setView(viewOf(next, Date.now(), isReleased));
  }, []);

  // `abandon` until it answers, then `status` while the payment is pending, for 60 s at most each.
  useEffect(() => {
    if (!reference || !mode) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = Date.now();
    const abandoning = mode === "abandon";
    const every = abandoning ? ABANDON_EVERY_MS : POLL_EVERY_MS;
    const path = `/payments/${encodeURIComponent(reference)}/${abandoning ? "abandon" : "status"}`;

    const tick = async () => {
      const result = await browserRequest<{ data: Status }>(apiUrl, path, abandoning ? { method: "POST" } : {});
      if (stopped) return;
      if (result.ok) {
        setOffline(false);
        if (abandoning) setReleased(true);
        apply(result.data.data, abandoning || released);
        if (result.data.data.status !== "pending") {
          setMode(null);
          return;
        }
        if (abandoning) {
          // Still pending at Jèko (should not happen): the payment is followed as usual.
          setMode("status");
          return;
        }
      } else if (result.status === 404) {
        // A 404 of `abandon` is checked by `status`: an API without `abandon` (before F14) is
        // followed as before instead of showing « introuvable ».
        if (abandoning) {
          setMode("status");
          return;
        }
        setView("not_found");
        setMode(null);
        return;
      } else {
        setOffline(result.status === 0);
      }
      if (Date.now() - startedAt >= POLL_FOR_MS) {
        setMode(null);
        setTimedOut(true);
        return;
      }
      const wait = !result.ok && result.status === 429 ? Math.max(every, (result.retryAfter ?? 5) * 1000) : every;
      timer = setTimeout(tick, wait);
    };

    void tick();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [apiUrl, reference, mode, released, apply]);

  /** « Vérifier maintenant » : asks the reconciliation to read Jèko now, then polls again. */
  const checkNow = async () => {
    if (!reference) return;
    setTimedOut(false);
    if (abandon && !released) {
      // The release never got through (network, 429): it is asked again.
      setMode("abandon");
      return;
    }
    setChecking(true);
    const result = await browserRequest<{ data: Status }>(apiUrl, `/payments/${encodeURIComponent(reference)}/refresh`, {
      method: "POST",
    });
    setChecking(false);
    if (result.ok) {
      apply(result.data.data, released);
      if (result.data.data.status !== "pending") return;
    } else if (result.status === 404) {
      setView("not_found");
      return;
    }
    setOffline(!result.ok && result.status === 0);
    setMode("status");
  };

  /** « Réessayer » : a new attempt (new reference), Jèko's page or the phone confirmation. */
  const retry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reference || retrying) return;
    if (!method) {
      // The button stays enabled until the request starts; the missing choice is said inline.
      setError(content.method_label);
      document.getElementById("pay-methods-legend")?.scrollIntoView({ block: "center" });
      return;
    }
    setRetrying(true);
    setError(null);
    const result = await browserRequest<{ data: Attempt }>(apiUrl, `/payments/${encodeURIComponent(reference)}/retry`, {
      method: "POST",
      json: { payment_method: method },
    });
    if (result.ok) {
      const attempt = result.data.data;
      if (attempt.confirmation === "redirect" && attempt.redirect_url) {
        window.location.assign(attempt.redirect_url);
        return;
      }
      router.replace(`/paiement/retour?ref=${encodeURIComponent(attempt.reference)}&moyen=${method}`);
      return;
    }
    setRetrying(false);
    if (result.status === 404) {
      setView("not_found");
      return;
    }
    if (retryClosedBy(result)) setRetryClosed(true);
    setError(retryError(result, errors));
  };

  const ussd = (view === "pending" || view === "loading") && initialMethod !== null && paymentMethod(initialMethod).ussd;
  const visual = {
    loading: "clock",
    pending: ussd ? "smartphone" : "clock",
    success: "check",
    failed: "cross",
    abandoned: "cross",
    expired: "clock",
    not_found: "alert",
  } as const;

  const heading = () => {
    switch (view) {
      case "success":
        return <Editable as="h1" className="pay-return-title" k="payment_return.states.success_title" value={content.success_title} />;
      case "failed":
        return <Editable as="h1" className="pay-return-title" k="payment_return.states.failed_title" value={content.failed_title} />;
      case "abandoned":
        return <Editable as="h1" className="pay-return-title" k="payment_return.states.abandoned_title" value={content.abandoned_title} />;
      case "expired":
        return <Editable as="h1" className="pay-return-title" k="payment_return.states.expired_title" value={content.expired_title} />;
      case "not_found":
        return <Editable as="h1" className="pay-return-title" k="payment_return.states.not_found_title" value={content.not_found_title} />;
      default:
        return ussd ? (
          <Editable as="h1" className="pay-return-title" k="payment_return.states.ussd_title" value={content.ussd_title} />
        ) : (
          <Editable as="h1" className="pay-return-title" k="payment_return.states.pending_title" value={content.pending_title} />
        );
    }
  };

  const text = () => {
    switch (view) {
      case "success": {
        // A membership due has its own message (C83): no ticket, no QR code.
        if (status?.payable.type === "membership_due") {
          return (
            <Editable as="p" className="pay-return-text" k="payment_return.states.success_dues_text" value={content.success_dues_text} />
          );
        }
        return <Editable as="p" className="pay-return-text" k="payment_return.states.success_text" value={content.success_text} />;
      }
      case "failed":
        return <Editable as="p" className="pay-return-text" k="payment_return.states.failed_text" value={content.failed_text} />;
      case "abandoned":
        return <Editable as="p" className="pay-return-text" k="payment_return.states.abandoned_text" value={content.abandoned_text} />;
      case "expired":
        return <Editable as="p" className="pay-return-text" k="payment_return.states.expired_text" value={content.expired_text} />;
      case "not_found":
        return <Editable as="p" className="pay-return-text" k="payment_return.states.not_found_text" value={content.not_found_text} />;
      default:
        return ussd && initialMethod ? (
          <p className="pay-return-text">
            {fillTemplate(content.ussd_text, { method: paymentMethod(initialMethod).name })}
          </p>
        ) : (
          <Editable as="p" className="pay-return-text" k="payment_return.states.pending_text" value={content.pending_text} />
        );
    }
  };

  const waiting = view === "pending" || view === "loading";
  const canRetry = status !== null && retryOffered(status, view);
  // The total paid, then its detail when the payer paid transaction fees (C97).
  const amounts = status ? paymentAmounts(status.base_amount ?? status.amount, status.transaction_fee, status.total ?? status.amount) : null;

  return (
    <div className={`pay-return is-${view}${ussd ? " is-ussd" : ""}`}>
      <div className="pay-return-visual" aria-hidden="true">
        {waiting ? <span className="pay-return-ring" /> : null}
        <Icon name={visual[view]} className="pay-return-icon" strokeWidth={2} />
      </div>

      <p className="kicker pay-return-kicker">
        <span className="kicker-line" aria-hidden="true" />
        <Editable k="payment_return.states.kicker" value={content.kicker} />
      </p>

      {/* The state is announced when it changes (pending → confirmed, failed, expired). */}
      <div className="pay-return-state" aria-live="polite" aria-atomic="true">
        {heading()}
        {text()}
        {ussd ? <Editable as="p" className="pay-return-hint" k="payment_return.states.ussd_steps" value={content.ussd_steps} /> : null}
        {waiting && timedOut ? <Editable as="p" className="pay-return-hint" k="payment_return.states.slow_text" value={content.slow_text} /> : null}
        {offline ? <Editable as="p" className="pay-return-hint is-alert" k="layout.errors.network_error" value={errors.network_error} /> : null}
      </div>

      {status ? (
        <dl className="pay-return-facts">
          <div className="is-wide">
            <dt>{content.object_label}</dt>
            <dd>{status.payable.label}</dd>
          </div>
          <div>
            <dt>{content.amount_label}</dt>
            <dd className="is-amount">{formatFcfa(amounts?.total ?? status.amount)}</dd>
            {amounts && amounts.fee > 0 ? (
              <dd className="is-split">
                <span>{formatFcfa(amounts.base)}</span>{" "}
                <span>
                  + <Editable k="layout.payments.fee_label" value={payments.fee_label} /> {formatFcfa(amounts.fee)}
                </span>
              </dd>
            ) : null}
          </div>
          <div>
            <dt>{content.reference_label}</dt>
            <dd className="is-code" translate="no">
              {status.reference}
            </dd>
          </div>
        </dl>
      ) : null}

      {view === "success" && status && (status.documents.ticket_url || status.documents.receipt_url) ? (
        <div className="pay-return-actions">
          {status.documents.ticket_url ? (
            <ButtonLink href={status.documents.ticket_url} edit={{ label: "payment_return.states.ticket_button" }}>
              {content.ticket_button}
            </ButtonLink>
          ) : null}
          {status.documents.receipt_url ? (
            <ButtonLink
              href={status.documents.receipt_url}
              variant={status.documents.ticket_url ? "outline" : "primary"}
              edit={{ label: "payment_return.states.receipt_button" }}
            >
              {content.receipt_button}
            </ButtonLink>
          ) : null}
        </div>
      ) : null}

      {waiting && timedOut ? (
        <div className="pay-return-actions">
          <button type="button" className="btn btn-blue" onClick={checkNow} disabled={checking} aria-busy={checking}>
            <span className="btn-label">
              {checking ? content.checking_label : content.check_label}
            </span>
          </button>
        </div>
      ) : null}

      {canRetry && retryClosed ? (
        <p ref={closedRef} tabIndex={-1} className="form-error pay-retry-closed" role="alert">
          {error}
        </p>
      ) : null}

      {canRetry && !retryClosed ? (
        <form className="pay-retry" onSubmit={retry} noValidate>
          <fieldset className="pay-methods" disabled={retrying}>
            <legend id="pay-methods-legend">{content.method_label}</legend>
            <div className="pay-methods-grid">
              {PAYMENT_METHODS.map((m) => (
                <label key={m.value} className="pay-method">
                  <input
                    type="radio"
                    name="payment_method"
                    value={m.value}
                    checked={method === m.value}
                    onChange={() => {
                      setMethod(m.value);
                      setError(null);
                    }}
                  />
                  <PayMark method={m.value} mark={m.mark} logo={m.logo} />
                  <span className="pay-method-name" translate="no">
                    {m.name}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="pay-return-actions">
            <button type="submit" className="btn btn-primary" disabled={retrying} aria-busy={retrying}>
              <span className="btn-label">
                {retrying ? (
                  content.retrying_label
                ) : (
                  <Editable k="payment_return.states.retry_label" value={content.retry_label} />
                )}
              </span>
            </button>
          </div>
        </form>
      ) : null}

      <Link href="/" className="text-link pay-return-back">
        <Icon name="arrow" className="back-link-icon" strokeWidth={2.2} />
        <Editable k="payment_return.states.back_label" value={content.back_label} />
      </Link>
    </div>
  );
}
