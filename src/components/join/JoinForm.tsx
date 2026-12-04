"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { easeOut } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { AlumniFields } from "@/components/forms/AlumniFields";
import { browserRequest, type BrowserResult } from "@/lib/api/browser";
import { fillTemplate } from "@/lib/format";
import { registryGaps as gaps } from "@/lib/registry-gaps";
import type {
  Cohort,
  ContactSettings,
  JoinProfile,
  LayoutErrors,
  LayoutUi,
  LegalSettings,
  PageSections,
  Specialty,
} from "@/lib/types";
import { useEditable, useEditItem, useEditScope, useStill } from "@/components/edit/EditContext";
import { Editable } from "@/components/edit/Editable";
import type { EditKey } from "@/lib/edit/registry.gen";

type Content = PageSections["join"]["form"];
type Status = "idle" | "sent";
type Field = "join_profile" | "first_name" | "last_name" | "email" | "phone" | "specialty_id" | "cohort_id" | "message" | "consent";
/** A message per field; `""` marks a field refused by the browser check (the message is above the button). */
type FieldErrors = Partial<Record<Field, string>>;

const FIELDS: Field[] = ["join_profile", "first_name", "last_name", "email", "phone", "specialty_id", "cohort_id", "message", "consent"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ERROR_ID = "join-form-error";

/** `{email}` and `{phone}` of the success text become links to the contact settings. */
function withContactLinks(text: string, contact: ContactSettings): ReactNode[] {
  return text.split(/(\{email\}|\{phone\})/).map((part, i) => {
    if (part === "{email}" && contact.email) {
      return (
        <a key={i} href={`mailto:${contact.email}`}>
          {contact.email}
        </a>
      );
    }
    if (part === "{phone}" && contact.phone_display) {
      return (
        <a key={i} href={`tel:${contact.phone_e164 ?? ""}`}>
          {contact.phone_display}
        </a>
      );
    }
    return part;
  });
}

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

/** Message of a refused request (§21 rule 11): 422, 429 with its delay, network. */
function submitError(result: Extract<BrowserResult<unknown>, { ok: false }>, errors: LayoutErrors): string {
  switch (result.status) {
    case 0:
      return errors.network_error;
    case 422:
      return errors.validation_failed;
    case 429:
      return fillTemplate(errors.too_many_requests, { seconds: result.retryAfter ?? 60 });
    default:
      return result.error?.message ?? errors.network_error;
  }
}

/**
 * « Rejoindre » form (C93, contract `POST /membership-applications`): the profile, first and
 * last name, e-mail, phone (normalised to E.164 by the API), the « alumni Wecode » block shared
 * with the event registration (specialty and cohort required when checked), an optional message,
 * the consent and the honeypot. JSON from the browser (CORS, no token). Errors land on their field
 * (422) or above the button (429, network); the success state offers another request.
 */
export function JoinForm({
  apiUrl,
  content,
  profiles,
  specialties,
  cohorts,
  contact,
  errors,
  legal,
  ui,
}: {
  /** WC_PUBLIC_API_URL, read at runtime by the page. */
  apiUrl: string;
  content: Content;
  profiles: JoinProfile[];
  specialties: Specialty[];
  cohorts: Cohort[];
  contact: ContactSettings;
  errors: LayoutErrors;
  legal: LegalSettings;
  ui: Pick<LayoutUi, "privacy_link_label">;
}) {
  // Draft mode: rendered in its final state (§8.6).
  const still = useStill();
  // Edit mode: the form is disabled, its labels stay selectable (§8.6).
  const locked = useEditScope();
  const formRef = useRef<HTMLFormElement>(null);
  const [profile, setProfile] = useState(profiles[0]?.key ?? "");
  const [alumni, setAlumni] = useState(false);
  const [specialty, setSpecialty] = useState("");
  const [cohort, setCohort] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  const clearError = (field: Field) => {
    setFieldErrors((current) => (field in current ? { ...current, [field]: undefined } : current));
  };

  /** Checks of the browser side; the server checks everything again (422). */
  const validate = (data: FormData): FieldErrors => {
    const found: FieldErrors = {};
    for (const name of ["first_name", "last_name", "email", "phone"] as const) {
      if (!String(data.get(name) ?? "").trim()) found[name] = "";
    }
    if (found.email === undefined && !EMAIL.test(String(data.get("email")).trim())) found.email = "";
    if (alumni && !specialty) found.specialty_id = "";
    if (alumni && !cohort) found.cohort_id = "";
    if (data.get("consent") !== "1") found.consent = "";
    return found;
  };

  const focusFirstError = (found: FieldErrors) => {
    const first = FIELDS.find((f) => f in found && found[f] !== undefined);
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
    if (Object.keys(found).length) {
      setFieldErrors(found);
      setFormError(content.error_text);
      focusFirstError(found);
      return;
    }

    const text = (name: string) => String(data.get(name) ?? "").trim();
    setSending(true);
    setFormError(null);
    const result = await browserRequest<{ data: { received: boolean } }>(apiUrl, "/membership-applications", {
      method: "POST",
      json: {
        join_profile: profile,
        first_name: text("first_name"),
        last_name: text("last_name"),
        email: text("email"),
        phone: text("phone"),
        is_alumni: alumni,
        ...(alumni ? { specialty_id: Number(specialty), cohort_id: Number(cohort) } : {}),
        message: text("message") || null,
        consent: true,
        website: String(data.get("website") ?? ""),
      },
    });
    setSending(false);

    if (!result.ok) {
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
      return;
    }

    setFieldErrors({});
    setAlumni(false);
    setSpecialty("");
    setCohort("");
    setStatus("sent");
  };

  const invalid = (field: Field) =>
    fieldErrors[field] !== undefined
      ? { "aria-invalid": true as const, "aria-describedby": fieldErrors[field] ? `join-${field}-error` : ERROR_ID }
      : {};
  const fieldError = (field: Field) =>
    fieldErrors[field] ? (
      <p id={`join-${field}-error`} className="field-error">
        {fieldErrors[field]}
      </p>
    ) : null;

  return (
    <div className="join">
      <fieldset className="profiles" aria-describedby={fieldErrors.join_profile ? "join-join_profile-error" : undefined}>
        <Editable
          as="legend"
          className="join-step"
          k="join.form.step1_label"
          value={content.step1_label}
          before={
            <>
              <span>01</span>{" "}
            </>
          }
        />
        <div className="profiles-grid">
          {profiles.map((p, i) => (
            <ProfileOption
              key={p.key}
              profile={p}
              index={i}
              selected={profile === p.key}
              locked={locked || sending}
              still={still}
              onSelect={() => {
                setProfile(p.key);
                clearError("join_profile");
              }}
            />
          ))}
        </div>
        {fieldError("join_profile")}
      </fieldset>

      <AnimatePresence mode="wait">
        {status === "sent" ? (
          <motion.div
            key="sent"
            className="join-success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: easeOut }}
            role="status"
          >
            <motion.span
              className="join-success-icon"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}
            >
              <Icon name="check" className="icon-md" strokeWidth={3} />
            </motion.span>
            <h3>{content.success_title}</h3>
            <p>{withContactLinks(content.success_text, contact)}</p>
            <button type="button" className="btn btn-outline" onClick={() => setStatus("idle")}>
              <span className="btn-label">{content.success_again_label}</span>
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            className="join-form"
            onSubmit={onSubmit}
            noValidate
            aria-busy={sending}
            initial={still ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.7, ease: easeOut }}
          >
            <Editable
              as="p"
              className="join-step"
              k="join.form.step2_label"
              value={content.step2_label}
              before={
                <>
                  <span>02</span>{" "}
                </>
              }
            />
            <fieldset className="join-fields" disabled={locked || sending}>
              <div className="form-grid">
                {(
                  [
                    ["first_name", content.first_name_label, "text", "given-name"],
                    ["last_name", content.last_name_label, "text", "family-name"],
                    ["email", content.email_label, "email", "email"],
                    ["phone", content.phone_label, "tel", "tel"],
                  ] as const
                ).map(([name, label, type, autoComplete]) => (
                  <div key={name} className={`field${fieldErrors[name] !== undefined ? " is-invalid" : ""}`}>
                    <input
                      id={`join-${name}`}
                      name={name}
                      type={type}
                      required
                      autoComplete={autoComplete}
                      inputMode={type === "tel" ? "tel" : type === "email" ? "email" : undefined}
                      spellCheck={type === "email" ? false : undefined}
                      autoCapitalize={type === "email" ? "none" : undefined}
                      maxLength={name === "email" ? 190 : name === "phone" ? 30 : 80}
                      placeholder=" "
                      data-field={name}
                      onInput={() => clearError(name)}
                      {...invalid(name)}
                    />
                    <Editable
                      as="label"
                      htmlFor={`join-${name}`}
                      k={`join.form.${name}_label` as EditKey}
                      value={label}
                      after={<span aria-hidden="true"> *</span>}
                    />
                    {fieldError(name)}
                  </div>
                ))}
              </div>

              <AlumniFields
                idPrefix="join"
                alumni={alumni}
                specialty={specialty}
                cohort={cohort}
                specialties={specialties}
                cohorts={cohorts}
                errors={{
                  specialty_id: fieldErrors.specialty_id,
                  cohort_id: fieldErrors.cohort_id,
                }}
                texts={{
                  // Registry gaps until gen:contracts brings the keys of Backend F13 part A (C93).
                  alumni: { value: gaps["join.form.alumni_label"], k: undefined },
                  specialty: { value: content.specialty_label, k: "join.form.specialty_label" },
                  specialtyPlaceholder: { value: gaps["join.form.specialty_placeholder"], k: undefined },
                  cohort: { value: content.cohort_label, k: "join.form.cohort_label" },
                  cohortPlaceholder: { value: gaps["join.form.cohort_placeholder"], k: undefined },
                }}
                onAlumni={(checked) => {
                  setAlumni(checked);
                  clearError("specialty_id");
                  clearError("cohort_id");
                }}
                onSpecialty={(id) => {
                  setSpecialty(id);
                  setCohort("");
                  clearError("specialty_id");
                }}
                onCohort={(id) => {
                  setCohort(id);
                  clearError("cohort_id");
                }}
              />

              <div className={`field${fieldErrors.message !== undefined ? " is-invalid" : ""}`}>
                <textarea
                  name="message"
                  id="join-message"
                  rows={4}
                  maxLength={2000}
                  placeholder=" "
                  data-field="message"
                  onInput={() => clearError("message")}
                  {...invalid("message")}
                />
                <Editable as="label" htmlFor="join-message" k="join.form.message_label" value={content.message_label} />
                {fieldError("message")}
              </div>

              <div>
                <label className={`check-field is-consent${fieldErrors.consent !== undefined ? " is-invalid" : ""}`}>
                  <input type="checkbox" name="consent" value="1" data-field="consent" onChange={() => clearError("consent")} {...invalid("consent")} />
                  <span className="check-box" aria-hidden="true">
                    <Icon name="check" className="icon-sm" strokeWidth={3} />
                  </span>
                  <JoinConsent value={content.consent_label} label={ui.privacy_link_label} legal={legal} />
                </label>
                {fieldError("consent")}
              </div>
            </fieldset>

            {/* Honeypot (§21 rule 11): hidden from people and from assistive technologies. */}
            <div className="hp-field" aria-hidden="true">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
              </label>
            </div>

            {formError ? (
              <p id={ERROR_ID} className="form-error" role="alert">
                {formError}
              </p>
            ) : null}
            <div className="form-foot">
              <button type="submit" className="btn btn-blue" disabled={sending} aria-disabled={locked || undefined}>
                <Editable className="btn-label" k="join.form.submit_label" value={content.submit_label} />
                <span className="btn-arrow" aria-hidden="true">
                  <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
                  <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
                </span>
              </button>
              <Editable as="p" className="form-note" k="join.form.note" value={content.note} />
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The consent zone: its `{privacy}` placeholder becomes the link after the override (§8.6). */
function JoinConsent({ value, label, legal }: { value: string; label: string; legal: LegalSettings }) {
  const [current, attrs] = useEditable("join.form.consent_label", value);
  return <span {...attrs}>{consentText(current, label, legal)}</span>;
}

/** A profile choice: a `join_profiles` item and its zones (§8.6). */
function ProfileOption({
  profile,
  index,
  selected,
  locked,
  still,
  onSelect,
}: {
  profile: JoinProfile;
  index: number;
  selected: boolean;
  locked: boolean;
  still: boolean;
  onSelect: () => void;
}) {
  const item = `join_profiles#${profile.id}` as const;
  const attrs = useEditItem(item);
  return (
    <motion.label
      className={`profile-card${selected ? " is-selected" : ""}`}
      initial={still ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: easeOut, delay: index * 0.08 }}
      whileHover={{ y: -6 }}
      {...attrs}
    >
      <input
        type="radio"
        disabled={locked}
        name="profile"
        value={profile.key}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
        data-field="join_profile"
      />
      <Icon name={profile.icon} className="icon-md" edit={`${item}.icon`} />
      <Editable as="strong" k={`${item}.title`} value={profile.title} />
      <Editable as="span" k={`${item}.text`} value={profile.text} />
      <span className="profile-check" aria-hidden="true">
        <Icon name="check" className="icon-sm" strokeWidth={3} />
      </span>
    </motion.label>
  );
}
