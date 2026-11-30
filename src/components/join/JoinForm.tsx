"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent, type ReactNode } from "react";
import { easeOut } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { fillTemplate } from "@/lib/format";
import type { ContactSettings, JoinProfile, PageSections, Specialty } from "@/lib/types";
import { useEditScope, useStill } from "@/components/edit/EditContext";

type Status = "idle" | "sent";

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

/**
 * Membership request form. There is no backend yet: on submit it opens the
 * visitor's mail app with a pre-filled message to the community address.
 * F6 (§13 step 8) sends it to `POST /membership-applications` instead.
 */
export function JoinForm({
  content,
  profiles,
  specialties,
  contact,
}: {
  content: PageSections["join"]["form"];
  profiles: JoinProfile[];
  specialties: Specialty[];
  contact: ContactSettings;
}) {
  // Draft mode: rendered in its final state (§8.6).
  const still = useStill();
  const [profile, setProfile] = useState(profiles[0]?.key ?? "");
  // Edit mode: the form is disabled, its labels stay selectable (§8.6).
  const locked = useEditScope();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (locked) return;
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      setError(content.error_text);
      form.reportValidity();
      return;
    }
    setError(null);
    const data = new FormData(form);
    const profileLabel = profiles.find((p) => p.key === profile)?.title ?? profile;
    const values = {
      profile: profileLabel,
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") || "—"),
      specialty: String(data.get("branch") || "—"),
      message: String(data.get("message") ?? ""),
    };
    const subject = fillTemplate(content.mail_subject, values);
    const body = fillTemplate(content.mail_body, values);
    window.location.href = `mailto:${contact.email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("sent");
  };

  return (
    <div className="join">
      <fieldset className="profiles">
        <legend className="join-step">
          <span>01</span> {content.step1_label}
        </legend>
        <div className="profiles-grid">
          {profiles.map((p, i) => (
            <motion.label
              key={p.key}
              className={`profile-card${profile === p.key ? " is-selected" : ""}`}
              initial={still ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: easeOut, delay: i * 0.08 }}
              whileHover={{ y: -6 }}
            >
              <input
                type="radio"
                disabled={locked}
                name="profile"
                value={p.key}
                checked={profile === p.key}
                onChange={() => setProfile(p.key)}
                className="sr-only"
              />
              <Icon name={p.icon} className="icon-md" />
              <strong>{p.title}</strong>
              <span>{p.text}</span>
              <span className="profile-check" aria-hidden="true">
                <Icon name="check" className="icon-sm" strokeWidth={3} />
              </span>
            </motion.label>
          ))}
        </div>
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
            className="join-form"
            onSubmit={onSubmit}
            noValidate
            initial={still ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.7, ease: easeOut }}
          >
            <p className="join-step">
              <span>02</span> {content.step2_label}
            </p>
            <div className="form-grid">
              <Field name="name" locked={locked} label={content.name_label} required autoComplete="name" />
              <Field name="email" locked={locked} label={content.email_label} type="email" required autoComplete="email" />
              <Field name="phone" locked={locked} label={content.phone_label} type="tel" autoComplete="tel" />
              <div className="field">
                <select name="branch" id="branch" defaultValue="" disabled={locked}>
                  <option value="">{content.specialty_none_label}</option>
                  {specialties.map((b) => (
                    <option key={b.slug} value={b.title}>
                      {b.title}
                    </option>
                  ))}
                </select>
                <label htmlFor="branch" className="is-fixed">
                  {content.specialty_label}
                </label>
              </div>
              <div className="field field-full">
                <textarea name="message" id="message" rows={4} placeholder=" " readOnly={locked} />
                <label htmlFor="message">{content.message_label}</label>
              </div>
            </div>
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
            <div className="form-foot">
              <button type="submit" className="btn btn-blue" aria-disabled={locked || undefined}>
                <span className="btn-label">{content.submit_label}</span>
                <span className="btn-arrow" aria-hidden="true">
                  <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
                  <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
                </span>
              </button>
              <p className="form-note">{content.note}</p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({
  name,
  label,
  type = "text",
  required,
  autoComplete,
  locked = false,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  locked?: boolean;
}) {
  return (
    <div className="field">
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder=" "
        readOnly={locked}
      />
      <label htmlFor={name}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
    </div>
  );
}
