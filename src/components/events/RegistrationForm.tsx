"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Editable, EditableTemplate } from "@/components/edit/Editable";
import { useEditScope } from "@/components/edit/EditContext";
import { eligibilityLabel, ticketPrice } from "@/components/events/TicketList";
import { Icon } from "@/components/ui/Icon";
import { browserRequest, type BrowserResult } from "@/lib/api/browser";
import type { components } from "@/lib/api/schema";
import { fillTemplate, formatDate, formatFcfa } from "@/lib/format";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/payments";
import { PayMark } from "@/components/payments/PayMark";
import type { EditKey } from "@/lib/edit/registry.gen";
import type { Cohort, LayoutErrors, LayoutUi, LegalSettings, PageSections, Specialty } from "@/lib/types";

type Availability = components["schemas"]["AvailabilityResource"];
type Ticket = Availability["ticket_types"][number];
type Created = components["schemas"]["RegistrationCreatedResource"];
type Content = PageSections["event_detail"]["registration"];
type Labels = PageSections["event_detail"]["labels"];
type Ui = Pick<
  LayoutUi,
  "places_left" | "places_left_one" | "price_free" | "price_from" | "privacy_link_label" | "ticketing_terms_link_label"
>;

type Load = { state: "loading" } | { state: "error" } | { state: "ready"; data: Availability };
type Done = { kind: "free"; ticketUrl: string | null } | { kind: "redirect" };
type Field =
  | "ticket_type_id"
  | "first_name"
  | "last_name"
  | "email"
  | "phone"
  | "photo"
  | "specialty_id"
  | "cohort_id"
  | "payment_method"
  | "consent";
type FieldErrors = Partial<Record<Field, string>>;

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
const FIELDS: Field[] = [
  "ticket_type_id",
  "first_name",
  "last_name",
  "email",
  "phone",
  "photo",
  "specialty_id",
  "cohort_id",
  "payment_method",
  "consent",
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** « Plus que 3 places » (Q17: shown from 10 places left), « Plus qu’une place ». */
const placesLeft = (n: number | null, ui: Ui) =>
  n === null || n > 10 || n < 1 ? null : n === 1 ? ui.places_left_one : fillTemplate(ui.places_left, { n });

/** `{terms}` and `{privacy}` of the consent become links when the legal pages exist (C… settings). */
function consentText(template: string, ui: Ui, legal: LegalSettings): ReactNode[] {
  return template.split(/(\{terms\}|\{privacy\})/).map((part, i) => {
    if (part === "{terms}" || part === "{privacy}") {
      const slug = part === "{terms}" ? legal.ticketing_terms_page_slug : legal.privacy_page_slug;
      const label = part === "{terms}" ? ui.ticketing_terms_link_label : ui.privacy_link_label;
      return slug ? (
        <Link key={i} href={`/${slug}`} target="_blank" rel="noopener">
          {label}
        </Link>
      ) : (
        label
      );
    }
    return part;
  });
}

/** Message of a refused registration (§21 rule 11, contract backend F9 §5): one per code. */
function submitError(result: Extract<BrowserResult<unknown>, { ok: false }>, errors: LayoutErrors): string {
  const code = result.error?.code ?? "";
  switch (result.status) {
    case 0:
      return errors.network_error;
    case 409:
      return code in errors ? errors[code as keyof LayoutErrors] : (result.error?.message ?? errors.registration_closed);
    case 422:
      return errors.validation_failed;
    case 429:
      return fillTemplate(errors.too_many_requests, { seconds: result.retryAfter ?? 60 });
    case 503:
      return code === "payments_disabled" ? errors.payments_disabled : errors.payment_provider_unavailable;
    default:
      return result.error?.message ?? errors.network_error;
  }
}

/**
 * Registration form of an event with `registration.mode = internal` (ARCHITECTURE §13 step 9,
 * contract backend F9 §5). Availability is read on mount (`no-store`); the form sends a multipart
 * `POST /events/{slug}/registrations`, then goes to Jèko (`redirect_url`), to the payment page for
 * MTN and Moov (USSD), or confirms a free ticket here with its download. Errors land on their field
 * (422) or above the button (409, 429, 503, network), in the brand tone.
 */
export function RegistrationForm({
  apiUrl,
  slug,
  opensAt,
  content,
  labels,
  ui,
  errors,
  legal,
  specialties,
  cohorts,
}: {
  /** WC_PUBLIC_API_URL, read at runtime by the page. */
  apiUrl: string;
  slug: string;
  /** `registration.opens_at` of the event, for « Les inscriptions ouvrent le … ». */
  opensAt: string | null;
  content: Content;
  labels: Labels;
  ui: Ui;
  errors: LayoutErrors;
  legal: LegalSettings;
  specialties: Specialty[];
  cohorts: Cohort[];
}) {
  const router = useRouter();
  // Edit mode: the form is shown disabled, its texts stay editable (§8.6).
  const locked = useEditScope();
  const formRef = useRef<HTMLFormElement>(null);
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [ticketId, setTicketId] = useState<number | null>(null);
  const [alumni, setAlumni] = useState(false);
  const [specialty, setSpecialty] = useState("");
  const [cohort, setCohort] = useState("");
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  const fetchAvailability = useCallback(async () => {
    setLoad({ state: "loading" });
    const result = await browserRequest<{ data: Availability }>(apiUrl, `/events/${encodeURIComponent(slug)}/availability`);
    setLoad(result.ok ? { state: "ready", data: result.data.data } : { state: "error" });
  }, [apiUrl, slug]);

  useEffect(() => {
    // Read on mount, never cached (§13 step 9): places move while the page is open.
    void fetchAvailability();
  }, [fetchAvailability]);

  // The local preview URL is released when it changes and when the form goes away.
  useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview]);

  const availability = load.state === "ready" ? load.data : null;
  const tickets = useMemo(() => availability?.ticket_types ?? [], [availability]);
  const ticket = tickets.find((t) => t.id === ticketId) ?? null;
  const paid = (ticket?.price ?? 0) > 0;
  const specialtyCohorts = cohorts.filter((c) => String(c.specialty_id) === specialty);
  const minutes = availability?.hold_minutes ?? 30;
  const left = placesLeft(availability?.remaining ?? null, ui);

  // A single choice is preselected; a choice that is no longer available is dropped.
  useEffect(() => {
    const open = tickets.filter((t) => t.available);
    if (ticketId !== null && !open.some((t) => t.id === ticketId)) setTicketId(null);
    else if (ticketId === null && open.length === 1) setTicketId(open[0].id);
  }, [tickets, ticketId]);

  const clearError = (field: Field) => {
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    setFormError(null);
  };

  const onPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    clearError("photo");
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) {
      e.target.value = "";
      setFieldErrors((current) => ({ ...current, photo: content.photo_wrong_type }));
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      e.target.value = "";
      setFieldErrors((current) => ({ ...current, photo: content.photo_too_big }));
      return;
    }
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  /** Checks of the browser side; the server checks everything again (422). */
  const validate = (data: FormData): FieldErrors => {
    const found: FieldErrors = {};
    const required = content.required_error;
    const choice = content.choice_error;
    if (!ticket) found.ticket_type_id = choice;
    for (const name of ["first_name", "last_name", "email", "phone"] as const) {
      if (!String(data.get(name) ?? "").trim()) found[name] = required;
    }
    if (!found.email && !EMAIL.test(String(data.get("email")).trim())) found.email = content.email_error;
    if (!photo) found.photo = required;
    if (alumni && !specialty) found.specialty_id = choice;
    if (alumni && specialty && !cohort) found.cohort_id = choice;
    if (paid && !method) found.payment_method = choice;
    if (data.get("consent") !== "1") found.consent = content.consent_error;
    return found;
  };

  const focusFirstError = (found: FieldErrors) => {
    const first = FIELDS.find((f) => found[f]);
    if (!first) return;
    requestAnimationFrame(() => {
      const target = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      target?.focus();
      target?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (locked || sending) return;
    const data = new FormData(e.currentTarget);
    const found = validate(data);
    if (!ticket || Object.keys(found).length) {
      setFieldErrors(found);
      setFormError(errors.validation_failed);
      focusFirstError(found);
      return;
    }

    const form = new FormData();
    form.set("ticket_type_id", String(ticket.id));
    for (const name of ["first_name", "last_name", "email", "phone"] as const) form.set(name, String(data.get(name)).trim());
    form.set("photo", photo!);
    form.set("is_alumni", alumni ? "1" : "0");
    if (alumni) {
      form.set("specialty_id", specialty);
      form.set("cohort_id", cohort);
    }
    if (paid && method) form.set("payment_method", method);
    form.set("consent", "1");
    form.set("website", String(data.get("website") ?? ""));

    setSending(true);
    setFormError(null);
    const result = await browserRequest<{ data: Created }>(apiUrl, `/events/${encodeURIComponent(slug)}/registrations`, {
      method: "POST",
      form,
    });

    if (!result.ok) {
      setSending(false);
      if (result.status === 422 && result.error?.errors) {
        const server: FieldErrors = {};
        for (const [name, messages] of Object.entries(result.error.errors)) {
          const field = (name === "is_alumni" ? "specialty_id" : name) as Field;
          if (FIELDS.includes(field) && messages?.length) server[field] = messages[0];
        }
        setFieldErrors(server);
        focusFirstError(server);
      }
      setFormError(submitError(result, errors));
      // The places moved: read them again (a ticket may be sold out now).
      if (result.status === 409) void fetchAvailability();
      return;
    }

    const created = result.data.data;
    if (created.status === "confirmed") {
      setDone({ kind: "free", ticketUrl: created.ticket_url });
      setSending(false);
      return;
    }
    const payment = created.payment;
    if (!payment) {
      setSending(false);
      setFormError(errors.payment_provider_unavailable);
      return;
    }
    setDone({ kind: "redirect" });
    if (payment.error || !payment.redirect_url || payment.confirmation === "ussd") {
      // USSD (MTN, Moov), or Jèko did not answer: the place stays held, the payment page follows
      // the attempt and offers « Réessayer ».
      const ussd = payment.confirmation === "ussd" && !payment.error && method ? `&moyen=${method}` : "";
      router.push(`/paiement/retour?ref=${encodeURIComponent(payment.reference)}${ussd}`);
      return;
    }
    window.location.assign(payment.redirect_url);
  };

  let body: ReactNode;
  if (done?.kind === "free") {
    body = (
      <div className="register-done" role="status">
        <span className="register-done-icon" aria-hidden="true">
          <Icon name="check" className="icon-md" strokeWidth={3} />
        </span>
        <Editable as="h3" k="event_detail.registration.free_success_title" value={content.free_success_title} />
        <Editable as="p" k="event_detail.registration.free_success_text" value={content.free_success_text} />
        {done.ticketUrl ? (
          <a className="btn btn-primary" href={done.ticketUrl} download>
            <Editable className="btn-label" k="event_detail.registration.ticket_button" value={content.ticket_button} />
          </a>
        ) : null}
      </div>
    );
  } else if (load.state === "loading") {
    body = (
      <p className="register-state" role="status">
        <span className="register-spinner" aria-hidden="true" />
        {content.loading_text}
      </p>
    );
  } else if (load.state === "error") {
    body = (
      <div className="register-state is-alert" role="alert">
        <Editable as="p" k="event_detail.registration.unavailable_text" value={content.unavailable_text} />
        <button type="button" className="btn btn-outline" onClick={() => void fetchAvailability()}>
          <Editable className="btn-label" k="event_detail.registration.reload_label" value={content.reload_label} />
        </button>
      </div>
    );
  } else if (!load.data.registration_open) {
    const reason = load.data.closed_reason;
    body = (
      <div className="register-state" role="status">
        <Icon name={reason === "not_open_yet" ? "clock" : "ticket"} className="icon-md register-state-icon" />
        {reason === "sold_out" ? (
          <Editable as="p" k="event_detail.registration.sold_out_text" value={content.sold_out_text} />
        ) : reason === "not_open_yet" && opensAt ? (
          <EditableTemplate as="p" k="event_detail.registration.not_open_text" value={content.not_open_text} values={{ date: formatDate(opensAt) }} />
        ) : reason === "no_ticket" ? (
          <Editable as="p" k="event_detail.registration.no_ticket_text" value={content.no_ticket_text} />
        ) : (
          <Editable as="p" k="event_detail.registration.closed_text" value={content.closed_text} />
        )}
      </div>
    );
  } else {
    const invalid = (field: Field) => (fieldErrors[field] ? { "aria-invalid": true as const, "aria-describedby": `${field}-error` } : {});
    const fieldError = (field: Field) =>
      fieldErrors[field] ? (
        <p id={`${field}-error`} className="field-error">
          {fieldErrors[field]}
        </p>
      ) : null;

    body = (
      <form ref={formRef} className="register-form" onSubmit={onSubmit} noValidate aria-busy={sending}>
        <fieldset
          className="register-group"
          disabled={locked || sending || done !== null}
          aria-describedby={fieldErrors.ticket_type_id ? "ticket_type_id-error" : undefined}
        >
          <Editable as="legend" className="register-legend" k="event_detail.registration.ticket_label" value={content.ticket_label} />
          <div className="ticket-options">
            {tickets.map((t: Ticket, i) => {
              const later = !t.on_sale;
              const soldOut = t.on_sale && !t.available;
              const few = t.available ? placesLeft(t.remaining, ui) : null;
              return (
                <label key={t.id} className={`ticket-option${later || soldOut ? " is-off" : ""}`}>
                  <input
                    type="radio"
                    name="ticket_type_id"
                    value={t.id}
                    checked={ticketId === t.id}
                    disabled={!t.available}
                    data-field={i === tickets.findIndex((x) => x.available) ? "ticket_type_id" : undefined}
                    onChange={() => {
                      setTicketId(t.id);
                      clearError("ticket_type_id");
                    }}
                  />
                  <span className="ticket-option-main">
                    <span className="ticket-option-name">{t.name}</span>
                    <span className="ticket-option-who">{eligibilityLabel(t.eligibility, labels)}</span>
                    {later && t.sales_start_at ? (
                      <EditableTemplate
                        className="ticket-option-note"
                        k="event_detail.labels.sales_from"
                        value={labels.sales_from}
                        values={{ date: formatDate(t.sales_start_at) }}
                      />
                    ) : soldOut ? (
                      <span className="ticket-option-note"><Editable k="event_detail.registration.ticket_sold_out" value={content.ticket_sold_out} /></span>
                    ) : few ? (
                      <span className="ticket-option-note is-few">{few}</span>
                    ) : null}
                  </span>
                  <span className={`ticket-option-price${t.price === 0 ? " is-free" : ""}`}>{ticketPrice(t.price, ui)}</span>
                  <span className="ticket-option-check" aria-hidden="true">
                    <Icon name="check" className="icon-sm" strokeWidth={3} />
                  </span>
                </label>
              );
            })}
          </div>
          {fieldError("ticket_type_id")}
        </fieldset>

        <fieldset className="register-group" disabled={locked || sending || done !== null}>
          <div className="form-grid">
            {(
              [
                ["first_name", content.first_name, "text", "given-name"],
                ["last_name", content.last_name, "text", "family-name"],
                ["email", content.email, "email", "email"],
                ["phone", content.phone, "tel", "tel"],
              ] as const
            ).map(([name, label, type, autoComplete]) => (
              <div key={name} className={`field${fieldErrors[name] ? " is-invalid" : ""}`}>
                <input
                  id={`reg-${name}`}
                  name={name}
                  type={type}
                  required
                  autoComplete={autoComplete}
                  inputMode={type === "tel" ? "tel" : type === "email" ? "email" : undefined}
                  spellCheck={type === "email" ? false : undefined}
                  autoCapitalize={type === "email" ? "none" : undefined}
                  maxLength={name === "email" ? 190 : 80}
                  placeholder=" "
                  data-field={name}
                  onInput={() => clearError(name)}
                  {...invalid(name)}
                />
                <Editable
                  as="label"
                  htmlFor={`reg-${name}`}
                  k={`event_detail.registration.${name}` as EditKey}
                  value={label}
                  after={<span aria-hidden="true"> *</span>}
                />
                {fieldError(name)}
              </div>
            ))}
          </div>

          <div className={`photo-field${fieldErrors.photo ? " is-invalid" : ""}`}>
            <span className="photo-field-preview" aria-hidden="true">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element -- local blob preview, never optimised.
                <img src={preview} alt="" width={96} height={96} />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <circle cx="12" cy="8.5" r="4" />
                  <path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5" />
                </svg>
              )}
            </span>
            <div className="photo-field-body">
              <Editable as="p" className="photo-field-label" id="reg-photo-label" k="event_detail.registration.photo" value={content.photo} after={<span aria-hidden="true"> *</span>} />
              <Editable as="p" className="photo-field-help" id="reg-photo-help" k="event_detail.registration.photo_help" value={content.photo_help} />
              <label className="btn btn-outline photo-field-button">
                <input
                  type="file"
                  name="photo"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  data-field="photo"
                  aria-labelledby="reg-photo-label"
                  aria-describedby={`reg-photo-help${fieldErrors.photo ? " photo-error" : ""}`}
                  aria-invalid={fieldErrors.photo ? true : undefined}
                  onChange={onPhoto}
                />
                <span className="btn-label">
                  {preview ? (
                    <Editable k="event_detail.registration.photo_change" value={content.photo_change} />
                  ) : (
                    <Editable k="event_detail.registration.photo_choose" value={content.photo_choose} />
                  )}
                </span>
              </label>
              {fieldError("photo")}
            </div>
          </div>

          <label className="check-field">
            <input
              type="checkbox"
              checked={alumni}
              onChange={(e) => {
                setAlumni(e.target.checked);
                clearError("specialty_id");
                clearError("cohort_id");
              }}
            />
            <span className="check-box" aria-hidden="true">
              <Icon name="check" className="icon-sm" strokeWidth={3} />
            </span>
            <Editable k="event_detail.registration.alumni_label" value={content.alumni_label} />
          </label>

          {alumni ? (
            <div className="form-grid register-alumni">
              <div className={`field${fieldErrors.specialty_id ? " is-invalid" : ""}`}>
                <select
                  id="reg-specialty"
                  value={specialty}
                  data-field="specialty_id"
                  onChange={(e) => {
                    setSpecialty(e.target.value);
                    setCohort("");
                    clearError("specialty_id");
                  }}
                  {...invalid("specialty_id")}
                >
                  <option value="">{content.specialty_placeholder}</option>
                  {specialties.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
                <Editable as="label" htmlFor="reg-specialty" className="is-fixed" k="event_detail.registration.specialty_label" value={content.specialty_label} after={<span aria-hidden="true"> *</span>} />
                {fieldError("specialty_id")}
              </div>
              <div className={`field${fieldErrors.cohort_id ? " is-invalid" : ""}`}>
                <select
                  id="reg-cohort"
                  value={cohort}
                  disabled={!specialty}
                  data-field="cohort_id"
                  onChange={(e) => {
                    setCohort(e.target.value);
                    clearError("cohort_id");
                  }}
                  {...invalid("cohort_id")}
                >
                  <option value="">{content.cohort_placeholder}</option>
                  {specialtyCohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.year ? `${c.name} (${c.year})` : c.name}
                    </option>
                  ))}
                </select>
                <Editable as="label" htmlFor="reg-cohort" className="is-fixed" k="event_detail.registration.cohort_label" value={content.cohort_label} after={<span aria-hidden="true"> *</span>} />
                {fieldError("cohort_id")}
              </div>
            </div>
          ) : null}
        </fieldset>

        {paid ? (
          <fieldset className="register-group pay-methods" disabled={locked || sending || done !== null}>
            <Editable as="legend" className="register-legend" k="event_detail.registration.payment_label" value={content.payment_label} />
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
        ) : null}

        <div className="register-group">
          <label className={`check-field is-consent${fieldErrors.consent ? " is-invalid" : ""}`}>
            <input
              type="checkbox"
              name="consent"
              value="1"
              disabled={locked || sending || done !== null}
              data-field="consent"
              onChange={() => clearError("consent")}
              {...invalid("consent")}
            />
            <span className="check-box" aria-hidden="true">
              <Icon name="check" className="icon-sm" strokeWidth={3} />
            </span>
            <span>{consentText(content.consent_label, ui, legal)}</span>
          </label>
          {fieldError("consent")}
        </div>

        {/* Honeypot (§10.6): hidden from people and from assistive technologies. */}
        <div className="hp-field" aria-hidden="true">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>

        {formError ? (
          <p className="form-error" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="register-foot">
          {ticket && paid ? (
            <p className="register-total">
              <Editable k="event_detail.registration.total_label" value={content.total_label} />
              <strong>{formatFcfa(ticket.price)}</strong>
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary register-submit" disabled={sending || done !== null} aria-disabled={locked || undefined}>
            <span className="btn-label">
              {done?.kind === "redirect" ? (
                content.redirecting_label
              ) : sending ? (
                content.submitting_label
              ) : ticket && !paid ? (
                <Editable k="event_detail.registration.submit_free_label" value={content.submit_free_label} />
              ) : (
                <Editable k="event_detail.registration.submit_label" value={content.submit_label} />
              )}
            </span>
            <span className="btn-arrow" aria-hidden="true">
              <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
              <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
            </span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <section id="inscription" className="section register-section" aria-labelledby="register-title">
      <div className="container register">
        <div className="register-intro">
          <p className="kicker">
            <span className="kicker-line" aria-hidden="true" />
            <Editable k="event_detail.labels.register_label" value={labels.register_label} />
          </p>
          <Editable as="h2" id="register-title" className="register-title" k="event_detail.registration.title" value={content.title} />
          <p className="register-lead">{fillTemplate(content.intro, { minutes })}</p>
          {left && availability?.registration_open && !done ? (
            <p className="register-left">
              <Icon name="alert" className="icon-sm" />
              {left}
            </p>
          ) : null}
        </div>
        <div className="register-card">
          {body}
        </div>
      </div>
    </section>
  );
}
