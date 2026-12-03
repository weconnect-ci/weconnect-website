"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Editable } from "@/components/edit/Editable";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { browserRequest, type BrowserResult } from "@/lib/api/browser";
import type { components } from "@/lib/api/schema";
import { fillTemplate, formatFcfa } from "@/lib/format";
import { PAYMENT_METHODS, paymentMethod, type PaymentMethod } from "@/lib/payments";
import { PayMark } from "@/components/payments/PayMark";
import { registryGaps as gaps } from "@/lib/registry-gaps";
import type { LayoutErrors, PageSections } from "@/lib/types";

type Status = components["schemas"]["PaymentStatusResource"];
type Attempt = components["schemas"]["PaymentAttemptResource"];
type Content = PageSections["payment_return"]["states"];
type View = "loading" | "pending" | "success" | "failed" | "expired" | "not_found";

/** §9.2 step 4: `status` every 2 s for 60 s, then « Vérifier maintenant » (`refresh`). */
const POLL_EVERY_MS = 2_000;
const POLL_FOR_MS = 60_000;

/**
 * The state shown for a payment. The page proves nothing (`issue` is ignored): only the API says
 * whether it is paid. A reservation past its `expires_at`, or an expired registration, is
 * « Réservation expirée » unless the payment succeeded.
 */
function viewOf(status: Status, now: number): View {
  if (status.status === "success") return "success";
  const expired =
    status.registration?.status === "expired" || (status.expires_at !== null && Date.parse(status.expires_at) <= now);
  if (expired) return "expired";
  return status.status === "pending" ? "pending" : "failed";
}

/** Message of a failed `retry` (§21 rule 11): one per error code, in the brand tone. */
function retryError(result: Extract<BrowserResult<unknown>, { ok: false }>, errors: LayoutErrors): string {
  switch (result.status) {
    case 0:
      return errors.network_error;
    case 409:
      return errors.retry_not_allowed;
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

/**
 * `/paiement/retour?ref=WCP-…` (ARCHITECTURE §13 step 10, contract backend F8 §7.1): follows a
 * payment until Jèko's answer, then shows « Paiement confirmé » (ticket and receipt), « Paiement
 * échoué » (« Réessayer », with another method if wanted) or « Réservation expirée ». With MTN or
 * Moov (`moyen`, set by our own retry), the waiting screen asks to confirm on the phone.
 */
export function PaymentReturn({
  apiUrl,
  reference,
  method: initialMethod,
  content,
  errors,
}: {
  /** WC_PUBLIC_API_URL, read at runtime by the page. */
  apiUrl: string;
  /** `null` when the address has no valid reference. */
  reference: string | null;
  /** Method of the attempt when our retry chose it (display only). */
  method: PaymentMethod | null;
  content: Content;
  errors: LayoutErrors;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<Status | null>(null);
  const [view, setView] = useState<View>(reference ? "loading" : "not_found");
  const [polling, setPolling] = useState(reference !== null);
  const [timedOut, setTimedOut] = useState(false);
  const [checking, setChecking] = useState(false);
  const [offline, setOffline] = useState(false);
  const [method, setMethod] = useState<PaymentMethod | null>(initialMethod);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = useCallback((next: Status) => {
    setStatus(next);
    setView(viewOf(next, Date.now()));
  }, []);

  // Polling while the payment is pending, for 60 seconds at most.
  useEffect(() => {
    if (!reference || !polling) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = Date.now();

    const tick = async () => {
      const result = await browserRequest<{ data: Status }>(apiUrl, `/payments/${encodeURIComponent(reference)}/status`);
      if (stopped) return;
      if (result.ok) {
        setOffline(false);
        apply(result.data.data);
        if (result.data.data.status !== "pending") {
          setPolling(false);
          return;
        }
      } else if (result.status === 404) {
        setView("not_found");
        setPolling(false);
        return;
      } else {
        setOffline(result.status === 0);
      }
      if (Date.now() - startedAt >= POLL_FOR_MS) {
        setPolling(false);
        setTimedOut(true);
        return;
      }
      const wait = !result.ok && result.status === 429 ? Math.max(POLL_EVERY_MS, (result.retryAfter ?? 5) * 1000) : POLL_EVERY_MS;
      timer = setTimeout(tick, wait);
    };

    void tick();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [apiUrl, reference, polling, apply]);

  /** « Vérifier maintenant » : asks the reconciliation to read Jèko now, then polls again. */
  const checkNow = async () => {
    if (!reference) return;
    setChecking(true);
    const result = await browserRequest<{ data: Status }>(apiUrl, `/payments/${encodeURIComponent(reference)}/refresh`, {
      method: "POST",
    });
    setChecking(false);
    if (result.ok) {
      apply(result.data.data);
      if (result.data.data.status !== "pending") return;
    } else if (result.status === 404) {
      setView("not_found");
      return;
    }
    setOffline(!result.ok && result.status === 0);
    setTimedOut(false);
    setPolling(true);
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
    setError(retryError(result, errors));
  };

  const ussd = (view === "pending" || view === "loading") && initialMethod !== null && paymentMethod(initialMethod).ussd;
  const visual = {
    loading: "clock",
    pending: ussd ? "smartphone" : "clock",
    success: "check",
    failed: "cross",
    expired: "clock",
    not_found: "alert",
  } as const;

  const heading = () => {
    switch (view) {
      case "success":
        return <Editable as="h1" className="pay-return-title" k="payment_return.states.success_title" value={content.success_title} />;
      case "failed":
        return <Editable as="h1" className="pay-return-title" k="payment_return.states.failed_title" value={content.failed_title} />;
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
        // A membership due has its own message (C83): no ticket, no QR code. Registry gap until
        // Backend adds `payment_return.states.success_dues_text` (F11b); then an <Editable>.
        if (status?.payable.type === "membership_due") {
          return <p className="pay-return-text">{gaps["payment_return.states.success_dues_text"]}</p>;
        }
        return <Editable as="p" className="pay-return-text" k="payment_return.states.success_text" value={content.success_text} />;
      }
      case "failed":
        return <Editable as="p" className="pay-return-text" k="payment_return.states.failed_text" value={content.failed_text} />;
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
            <dd className="is-amount">{formatFcfa(status.amount)}</dd>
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

      {view === "failed" && status?.retry_allowed ? (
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
