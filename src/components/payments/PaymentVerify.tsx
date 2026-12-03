"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Editable } from "@/components/edit/Editable";
import { useEditScope } from "@/components/edit/EditContext";
import { PayMark } from "@/components/payments/PayMark";
import { Icon } from "@/components/ui/Icon";
import { browserRequest } from "@/lib/api/browser";
import type { components } from "@/lib/api/schema";
import { fillTemplate, formatDate, formatFcfa } from "@/lib/format";
import { isPaymentMethod, isPaymentReference, paymentMethod } from "@/lib/payments";
import { registryGaps as gaps } from "@/lib/registry-gaps";
import type { LayoutErrors, PageSections } from "@/lib/types";

type Payment = components["schemas"]["VerifiedPaymentResource"]["payment"];
type Content = PageSections["dues_verify"];
type Found = { kind: "one"; payment: Payment } | { kind: "history"; payments: Payment[] };

const STATUS_KEYS = {
  pending: "status_pending",
  success: "status_success",
  failed: "status_failed",
  cancelled: "status_cancelled",
} as const;

/** Name of the method: the mobile money brand, or the channel of a payment made by hand. */
function methodName(payment: Payment): string {
  if (payment.payment_method && isPaymentMethod(payment.payment_method)) return paymentMethod(payment.payment_method).name;
  switch (payment.channel) {
    case "cash":
      return gaps["dues_verify.result.channel_cash"];
    case "bank_transfer":
      return gaps["dues_verify.result.channel_bank_transfer"];
    default:
      return gaps["dues_verify.result.channel_other"];
  }
}

function PaymentCard({ payment, result }: { payment: Payment; result: Content["result"] }) {
  const method = payment.payment_method && isPaymentMethod(payment.payment_method) ? paymentMethod(payment.payment_method) : null;
  return (
    <li className={`verify-card is-${payment.status}`}>
      <div className="verify-card-head">
        <span className="verify-card-amount">{formatFcfa(payment.amount)}</span>
        <Editable className={`dues-card-status is-${payment.status}`} k={`dues_verify.result.${STATUS_KEYS[payment.status]}`} value={result[STATUS_KEYS[payment.status]]} />
      </div>
      <dl className="verify-card-facts">
        <div className="is-wide">
          <Editable as="dt" k="dues_verify.result.label_label" value={result.label_label} />
          <dd>{payment.label}</dd>
        </div>
        <div>
          <dt>{gaps["dues_verify.result.reference_label"]}</dt>
          <dd className="is-code" translate="no">
            {payment.reference}
          </dd>
        </div>
        <div>
          <Editable as="dt" k="dues_verify.result.date_label" value={result.date_label} />
          <dd>{payment.paid_at ? formatDate(payment.paid_at) : gaps["dues_verify.result.not_paid_date"]}</dd>
        </div>
        <div className="is-wide">
          <Editable as="dt" k="dues_verify.result.method_label" value={result.method_label} />
          <dd className="verify-card-method">
            {method ? <PayMark method={method.value} mark={method.mark} logo={method.logo} /> : null}
            <span translate="no">{methodName(payment)}</span>
          </dd>
        </div>
      </dl>
    </li>
  );
}

/**
 * `/cotisation/verifier` (ARCHITECTURE §13 step 11, `POST /payments/verify`): the reference alone
 * gives that payment; with the phone used to pay, the history of that phone. A wrong reference or
 * phone gives the same 404 (`payment_not_found`). Errors 422, 429 and network in the brand tone.
 */
export function PaymentVerify({
  apiUrl,
  content,
  errors,
}: {
  /** WC_PUBLIC_API_URL, read at runtime by the page. */
  apiUrl: string;
  content: Pick<Content, "form" | "result">;
  errors: LayoutErrors;
}) {
  const locked = useEditScope();
  const formRef = useRef<HTMLFormElement>(null);
  const [sending, setSending] = useState(false);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [found, setFound] = useState<Found | null>(null);
  const { form, result } = content;
  const errorRef = useRef<HTMLParagraphElement>(null);

  // A refused call: the button was disabled while sending, so focus goes to the message.
  useEffect(() => {
    if (formError) errorRef.current?.focus();
  }, [formError]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (locked || sending) return;
    const data = new FormData(event.currentTarget);
    const reference = String(data.get("reference") ?? "").trim().toUpperCase();
    const phone = String(data.get("phone") ?? "").trim();
    if (!isPaymentReference(reference)) {
      setReferenceError(gaps["dues_verify.form.reference_error"]);
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>("#verify-reference")?.focus());
      return;
    }
    setReferenceError(null);
    setSending(true);
    setFormError(null);
    const response = await browserRequest<{ data: { payment: Payment } | { payments: Payment[] } }>(apiUrl, "/payments/verify", {
      method: "POST",
      json: phone ? { reference, phone } : { reference },
    });
    setSending(false);
    if (response.ok) {
      const body = response.data.data;
      setFound("payments" in body ? { kind: "history", payments: body.payments } : { kind: "one", payment: body.payment });
      return;
    }
    setFound(null);
    switch (response.status) {
      case 0:
        setFormError(errors.network_error);
        break;
      case 404:
        setFormError(form.not_found_text);
        break;
      case 422:
        setFormError(errors.validation_failed);
        break;
      case 429:
        setFormError(fillTemplate(errors.too_many_requests, { seconds: response.retryAfter ?? 60 }));
        break;
      default:
        setFormError(response.error?.message ?? errors.network_error);
    }
  };

  return (
    <div className="verify">
      <form ref={formRef} className="register-form" onSubmit={onSubmit} noValidate aria-busy={sending}>
        <fieldset className="register-group" disabled={locked || sending}>
          <div className="form-grid">
            <div className={`field${referenceError ? " is-invalid" : ""}`}>
              <input
                id="verify-reference"
                name="reference"
                type="text"
                required
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={24}
                placeholder=" "
                translate="no"
                aria-invalid={referenceError ? true : undefined}
                aria-describedby={referenceError ? "reference-error" : undefined}
                onInput={() => setReferenceError(null)}
              />
              <Editable as="label" htmlFor="verify-reference" k="dues_verify.form.reference_label" value={form.reference_label} after={<span aria-hidden="true"> *</span>} />
              {referenceError ? (
                <p id="reference-error" className="field-error">
                  {referenceError}
                </p>
              ) : null}
            </div>
            <div className="field">
              <input id="verify-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} placeholder=" " aria-describedby="verify-phone-help" />
              <Editable as="label" htmlFor="verify-phone" k="dues_verify.form.phone_label" value={form.phone_label} />
            </div>
          </div>
          <Editable as="p" id="verify-phone-help" className="dues-help" k="dues_verify.form.phone_help" value={form.phone_help} />
        </fieldset>
        {formError ? (
          <p ref={errorRef} className="form-error" role="alert" tabIndex={-1}>
            {formError}
          </p>
        ) : null}
        <div className="register-foot">
          <button type="submit" className="btn btn-primary register-submit" disabled={sending} aria-disabled={locked || undefined}>
            <span className="btn-label">
              {sending ? gaps["dues_verify.form.searching_label"] : <Editable k="dues_verify.form.submit_label" value={form.submit_label} />}
            </span>
            <span className="btn-arrow" aria-hidden="true">
              <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
              <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
            </span>
          </button>
        </div>
      </form>

      <div aria-live="polite">
        {found ? (
          <section className="verify-result" aria-labelledby="verify-result-title">
            <h3 id="verify-result-title" className="register-legend">
              {found.kind === "history" ? <Editable k="dues_verify.result.history_title" value={result.history_title} /> : gaps["dues_verify.result.single_title"]}
            </h3>
            <ul className="verify-list">
              {(found.kind === "history" ? found.payments : [found.payment]).map((payment) => (
                <PaymentCard key={payment.reference} payment={payment} result={result} />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
