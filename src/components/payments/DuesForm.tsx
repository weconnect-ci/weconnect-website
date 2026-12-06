"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Editable, EditableTemplate } from "@/components/edit/Editable";
import { useEditScope } from "@/components/edit/EditContext";
import { PayMark } from "@/components/payments/PayMark";
import { ButtonAmount, PaymentSummary } from "@/components/payments/PaymentSummary";
import { Icon } from "@/components/ui/Icon";
import { browserRequest, type BrowserResult } from "@/lib/api/browser";
import type { components } from "@/lib/api/schema";
import { fillTemplate, formatDate, formatFcfa } from "@/lib/format";
import { PAYMENT_METHODS, paymentAmounts, type PaymentMethod } from "@/lib/payments";
import type { LayoutErrors, LayoutPayments, LayoutUi, LegalSettings, PageSections } from "@/lib/types";

type Lookup = components["schemas"]["DuesLookupResource"];
type Due = Lookup["dues"][number];
type Paid = components["schemas"]["DuePaymentResource"];
type Content = PageSections["dues"];
type Failure = Extract<BrowserResult<unknown>, { ok: false }>;
type Field = "member_code" | "phone" | "payment_method" | "consent";
type FieldErrors = Partial<Record<Field, string>>;

/** `{privacy}` of the consent becomes a link when the privacy page exists. */
function consentText(template: string, label: string, legal: LegalSettings): ReactNode[] {
  return template.split(/(\{privacy\})/).map((part, i) =>
    part === "{privacy}" ? (
      legal.privacy_page_slug ? (
        <Link key={i} href={`/${legal.privacy_page_slug}`} target="_blank" rel="noopener">
          {label}
        </Link>
      ) : (
        label
      )
    ) : (
      part
    ),
  );
}

/** Message of a refused call (§21 rule 11): one per status, in the brand tone. */
function failureText(result: Failure, errors: LayoutErrors, notFound: string): string {
  switch (result.status) {
    case 0:
      return errors.network_error;
    case 404:
      return notFound;
    case 409:
      return errors.due_not_payable;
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

/**
 * `/cotisation` (ARCHITECTURE §13 step 11, contract backend F10 §7): the member gives their code
 * and phone (`POST /dues/lookup`), sees each open due with what is left to pay, read-only — **no
 * amount field** (C74, Q15): the server charges exactly the rest — then picks a method and pays
 * (`POST /dues/pay`): Jèko's page, or `/paiement/retour` for MTN and Moov (USSD). A due that cannot
 * be paid online (`payable_online: false`) says so and offers no payment. Errors 404, 409, 422,
 * 429, 502, 503 and network land above the button, in the brand tone.
 */
export function DuesForm({
  apiUrl,
  content,
  errors,
  payments,
  privacyLabel,
  legal,
}: {
  /** WC_PUBLIC_API_URL, read at runtime by the page. */
  apiUrl: string;
  content: Pick<Content, "lookup" | "dues">;
  errors: LayoutErrors;
  /** `layout.payments`: fee and total labels of the payment step (C97). */
  payments: LayoutPayments;
  privacyLabel: LayoutUi["privacy_link_label"];
  legal: LegalSettings;
}) {
  const router = useRouter();
  // Edit mode: the form is shown disabled, its texts stay editable (§8.6).
  const locked = useEditScope();
  const lookupRef = useRef<HTMLFormElement>(null);
  const payRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const [credentials, setCredentials] = useState<{ member_code: string; phone: string } | null>(null);
  const [found, setFound] = useState<Lookup | null>(null);
  const [dueId, setDueId] = useState<number | null>(null);
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const { lookup, dues } = content;

  // A refused call: the button was disabled while sending, so focus goes to the message.
  useEffect(() => {
    if (formError) errorRef.current?.focus();
  }, [formError]);
  const due: Due | null = found?.dues.find((d) => d.id === dueId) ?? null;
  // What the member pays (C97): the rest of the due, the transaction fee and the total, from the API.
  const amounts = due ? paymentAmounts(due.amount ?? due.remaining, due.transaction_fee, due.total) : null;

  const clearError = (field: Field) => setFieldErrors((current) => ({ ...current, [field]: undefined }));
  const invalid = (field: Field) => (fieldErrors[field] ? { "aria-invalid": true as const, "aria-describedby": `${field}-error` } : {});
  const fieldError = (field: Field) =>
    fieldErrors[field] ? (
      <p id={`${field}-error`} className="field-error">
        {fieldErrors[field]}
      </p>
    ) : null;
  const focusField = (form: HTMLFormElement | null, field: Field) =>
    requestAnimationFrame(() => {
      const target = form?.querySelector<HTMLElement>(`[data-field="${field}"]`);
      target?.focus();
      target?.scrollIntoView({ block: "center", behavior: "smooth" });
    });

  /** Reads the dues again with the same credentials (after a 409: the due moved). */
  const load = async (pair: { member_code: string; phone: string }) => {
    const result = await browserRequest<{ data: Lookup }>(apiUrl, "/dues/lookup", { method: "POST", json: pair });
    if (!result.ok) return result;
    const data = result.data.data;
    setCredentials(pair);
    setFound(data);
    const first = data.dues.find((d) => d.payable_online) ?? data.dues[0] ?? null;
    setDueId(first?.id ?? null);
    return result;
  };

  const onLookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (locked || sending) return;
    const data = new FormData(event.currentTarget);
    const pair = {
      member_code: String(data.get("member_code") ?? "").trim().toUpperCase(),
      phone: String(data.get("phone") ?? "").trim(),
    };
    const missing: FieldErrors = {};
    if (!pair.member_code) missing.member_code = lookup.member_code_error;
    if (!pair.phone) missing.phone = lookup.phone_error;
    setFieldErrors(missing);
    if (missing.member_code || missing.phone) {
      focusField(lookupRef.current, missing.member_code ? "member_code" : "phone");
      return;
    }
    setSending(true);
    setFormError(null);
    const result = await load(pair);
    setSending(false);
    if (!result.ok) {
      if (result.status === 422 && result.error?.errors) {
        const server: FieldErrors = {};
        for (const name of ["member_code", "phone"] as const) {
          const message = result.error.errors[name]?.[0];
          if (message) server[name] = message;
        }
        setFieldErrors(server);
      }
      setFormError(failureText(result, errors, lookup.not_found_text));
    }
  };

  const onPay = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (locked || sending || !credentials || !due) return;
    const consent = new FormData(event.currentTarget).get("consent") === "1";
    const missing: FieldErrors = {};
    if (!method) missing.payment_method = dues.method_error;
    if (!consent) missing.consent = dues.consent_error;
    setFieldErrors(missing);
    if (missing.payment_method || missing.consent) {
      focusField(payRef.current, missing.payment_method ? "payment_method" : "consent");
      return;
    }
    setSending(true);
    setFormError(null);
    // No amount is sent: the server charges the rest of the due (Q15).
    const result = await browserRequest<{ data: Paid }>(apiUrl, "/dues/pay", {
      method: "POST",
      json: { ...credentials, due_id: due.id, payment_method: method, consent: true },
    });
    if (!result.ok) {
      setSending(false);
      setFormError(failureText(result, errors, lookup.not_found_text));
      if (result.status === 404) {
        setFound(null);
        setCredentials(null);
      } else if (result.status === 409) {
        // Paid, exempted or closed meanwhile: show the dues as they are now.
        void load(credentials);
      }
      return;
    }
    const payment = result.data.data.payment;
    setRedirecting(true);
    if (payment.confirmation === "redirect" && payment.redirect_url) {
      window.location.assign(payment.redirect_url);
      return;
    }
    // MTN and Moov: the payer confirms on the phone; the return page follows the payment.
    router.push(`/paiement/retour?ref=${encodeURIComponent(payment.reference)}&moyen=${method}`);
  };

  const errorBox = formError ? (
    <p ref={errorRef} className="form-error" role="alert" tabIndex={-1}>
      {formError}
    </p>
  ) : null;

  const submitButton = (label: ReactNode) => (
    <button type="submit" className="btn btn-primary register-submit" disabled={sending || redirecting} aria-disabled={locked || undefined}>
      <span className="btn-label">{label}</span>
      <span className="btn-arrow" aria-hidden="true">
        <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
        <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
      </span>
    </button>
  );

  if (!found || !credentials) {
    return (
      <form ref={lookupRef} className="register-form dues-lookup" onSubmit={onLookup} noValidate aria-busy={sending}>
        <fieldset className="register-group" disabled={locked || sending}>
          <div className="form-grid">
            <div className={`field${fieldErrors.member_code ? " is-invalid" : ""}`}>
              <input
                id="dues-member_code"
                name="member_code"
                type="text"
                required
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={20}
                placeholder=" "
                translate="no"
                data-field="member_code"
                aria-describedby={fieldErrors.member_code ? "member_code-error dues-code-help" : "dues-code-help"}
                aria-invalid={fieldErrors.member_code ? true : undefined}
                onInput={() => clearError("member_code")}
              />
              <Editable as="label" htmlFor="dues-member_code" k="dues.lookup.member_code_label" value={lookup.member_code_label} after={<span aria-hidden="true"> *</span>} />
              {fieldError("member_code")}
            </div>
            <div className={`field${fieldErrors.phone ? " is-invalid" : ""}`}>
              <input
                id="dues-phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                maxLength={30}
                placeholder=" "
                data-field="phone"
                onInput={() => clearError("phone")}
                {...invalid("phone")}
              />
              <Editable as="label" htmlFor="dues-phone" k="dues.lookup.phone_label" value={lookup.phone_label} after={<span aria-hidden="true"> *</span>} />
              {fieldError("phone")}
            </div>
          </div>
          <Editable as="p" id="dues-code-help" className="dues-help" k="dues.lookup.member_code_help" value={lookup.member_code_help} />
        </fieldset>
        {errorBox}
        <div className="register-foot">
          {submitButton(sending ? lookup.searching_label : <Editable k="dues.lookup.submit_label" value={lookup.submit_label} />)}
        </div>
      </form>
    );
  }

  const changeMember = (
    <button
      type="button"
      className="dues-change"
      onClick={() => {
        setFound(null);
        setCredentials(null);
        setFormError(null);
        setFieldErrors({});
        setMethod(null);
      }}
    >
      <Icon name="arrow" className="dues-change-icon" strokeWidth={2.2} />
      <Editable k="dues.lookup.change_label" value={lookup.change_label} />
    </button>
  );

  return (
    <div className="dues-found">
      <div className="dues-found-head">
        <EditableTemplate as="p" className="dues-greeting" k="dues.dues.greeting" value={dues.greeting} values={{ first_name: found.member.first_name }} />
        {changeMember}
      </div>

      {found.dues.length === 0 ? (
        <div className="register-done" role="status">
          <span className="register-done-icon" aria-hidden="true">
            <Icon name="check" className="icon-md" strokeWidth={3} />
          </span>
          <Editable as="p" k="dues.dues.empty_text" value={dues.empty_text} />
        </div>
      ) : (
        <form ref={payRef} className="register-form" onSubmit={onPay} noValidate aria-busy={sending}>
          <fieldset className="register-group" disabled={locked || sending || redirecting}>
            <legend className="register-legend">{found.dues.length > 1 ? <Editable k="dues.dues.choose_label" value={dues.choose_label} /> : <Editable k="dues.dues.title" value={dues.title} />}</legend>
            <div className="dues-list">
              {found.dues.map((d) => {
                const paidShare = d.amount_due > 0 ? Math.min(100, Math.round((d.amount_paid * 100) / d.amount_due)) : 0;
                const card = (
                  <>
                    <span className="dues-card-head">
                      <span className="dues-card-title">{d.campaign.title}</span>
                      <span className={`dues-card-status is-${d.status}`}>
                        {d.status === "partial" ? (
                          <Editable k="dues.dues.status_partial" value={dues.status_partial} />
                        ) : (
                          <Editable k="dues.dues.status_unpaid" value={dues.status_unpaid} />
                        )}
                      </span>
                    </span>
                    <EditableTemplate className="dues-card-date" k="dues.dues.due_date_text" value={dues.due_date_text} values={{ date: formatDate(d.campaign.due_date) }} />
                    <dl className="dues-card-amounts">
                      <div>
                        <Editable as="dt" k="dues.dues.amount_due_label" value={dues.amount_due_label} />
                        <dd>{formatFcfa(d.amount_due)}</dd>
                      </div>
                      <div>
                        <Editable as="dt" k="dues.dues.amount_paid_label" value={dues.amount_paid_label} />
                        <dd>{formatFcfa(d.amount_paid)}</dd>
                      </div>
                      <div className="is-rest">
                        <Editable as="dt" k="dues.dues.remaining_label" value={dues.remaining_label} />
                        <dd>{formatFcfa(d.remaining)}</dd>
                      </div>
                    </dl>
                    <span className="dues-card-bar" aria-hidden="true">
                      <span style={{ width: `${paidShare}%` }} />
                    </span>
                    {!d.payable_online ? <span className="dues-card-note"><Editable k="dues.dues.offline_text" value={dues.offline_text} /></span> : null}
                  </>
                );
                return found.dues.length > 1 ? (
                  <label key={d.id} className="dues-card is-choice">
                    <input
                      type="radio"
                      name="due_id"
                      value={d.id}
                      checked={dueId === d.id}
                      onChange={() => {
                        setDueId(d.id);
                        setFormError(null);
                      }}
                    />
                    {card}
                    <span className="ticket-option-check" aria-hidden="true">
                      <Icon name="check" className="icon-sm" strokeWidth={3} />
                    </span>
                  </label>
                ) : (
                  <div key={d.id} className="dues-card">
                    {card}
                  </div>
                );
              })}
            </div>
          </fieldset>

          {due && due.payable_online ? (
            <>
              <fieldset className="register-group pay-methods" disabled={locked || sending || redirecting}>
                <Editable as="legend" className="register-legend" k="dues.dues.payment_label" value={dues.payment_label} />
                <div className="pay-methods-grid">
                  {PAYMENT_METHODS.map((m, i) => (
                    <label key={m.value} className="pay-method">
                      <input
                        type="radio"
                        name="payment_method"
                        value={m.value}
                        checked={method === m.value}
                        data-field={i === 0 ? "payment_method" : undefined}
                        aria-describedby={fieldErrors.payment_method ? "payment_method-error" : undefined}
                        onChange={() => {
                          setMethod(m.value);
                          clearError("payment_method");
                        }}
                      />
                      <PayMark method={m.value} mark={m.mark} logo={m.logo} />
                      <span className="pay-method-name" translate="no">
                        {m.name}
                      </span>
                    </label>
                  ))}
                </div>
                {fieldError("payment_method")}
              </fieldset>

              <div className="register-group">
                <label className={`check-field is-consent${fieldErrors.consent ? " is-invalid" : ""}`}>
                  <input
                    type="checkbox"
                    name="consent"
                    value="1"
                    disabled={locked || sending || redirecting}
                    data-field="consent"
                    onChange={() => clearError("consent")}
                    {...invalid("consent")}
                  />
                  <span className="check-box" aria-hidden="true">
                    <Icon name="check" className="icon-sm" strokeWidth={3} />
                  </span>
                  <span>{consentText(dues.consent_label, privacyLabel, legal)}</span>
                </label>
                {fieldError("consent")}
              </div>

              {errorBox}

              <div className="register-foot">
                {amounts ? (
                  <PaymentSummary
                    caption={<Editable k="dues.dues.amount_to_pay_label" value={dues.amount_to_pay_label} />}
                    item={due.campaign.title}
                    amounts={amounts}
                    payments={payments}
                    note={<Editable as="small" className="dues-total-note" k="dues.dues.amount_note" value={dues.amount_note} />}
                  />
                ) : null}
                {submitButton(
                  redirecting ? (
                    dues.redirecting_label
                  ) : sending ? (
                    dues.submitting_label
                  ) : (
                    <>
                      <Editable k="dues.dues.submit_label" value={dues.submit_label} />
                      {amounts ? <ButtonAmount total={amounts.total} /> : null}
                    </>
                  ),
                )}
              </div>
            </>
          ) : (
            errorBox
          )}
        </form>
      )}
    </div>
  );
}
