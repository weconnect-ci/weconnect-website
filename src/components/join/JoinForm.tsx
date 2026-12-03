"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent, type ReactNode } from "react";
import { easeOut } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { fillTemplate } from "@/lib/format";
import type { ContactSettings, JoinProfile, PageSections, Specialty } from "@/lib/types";
import { useEditable, useEditItem, useEditScope, useStill } from "@/components/edit/EditContext";
import { Editable } from "@/components/edit/Editable";
import type { EditKey } from "@/lib/edit/registry.gen";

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
  const [noneLabel, noneAttrs] = useEditable("join.form.specialty_none_label", content.specialty_none_label);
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
              locked={locked}
              still={still}
              onSelect={() => setProfile(p.key)}
            />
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
            <div className="form-grid">
              <Field name="name" locked={locked} label={content.name_label} labelKey="join.form.name_label" required autoComplete="name" />
              <Field
                name="email"
                locked={locked}
                label={content.email_label}
                labelKey="join.form.email_label"
                type="email"
                required
                autoComplete="email"
              />
              <Field name="phone" locked={locked} label={content.phone_label} labelKey="join.form.phone_label" type="tel" autoComplete="tel" />
              <div className="field">
                <select name="branch" id="branch" defaultValue="" disabled={locked}>
                  <option value="" {...noneAttrs}>
                    {noneLabel}
                  </option>
                  {specialties.map((b) => (
                    <option key={b.slug} value={b.title}>
                      {b.title}
                    </option>
                  ))}
                </select>
                <Editable as="label" htmlFor="branch" className="is-fixed" k="join.form.specialty_label" value={content.specialty_label} />
              </div>
              <div className="field field-full">
                <textarea name="message" id="message" rows={4} placeholder=" " readOnly={locked} />
                <Editable as="label" htmlFor="message" k="join.form.message_label" value={content.message_label} />
              </div>
            </div>
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
            <div className="form-foot">
              <button type="submit" className="btn btn-blue" aria-disabled={locked || undefined}>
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

function Field({
  name,
  label,
  type = "text",
  required,
  autoComplete,
  locked = false,
  labelKey,
}: {
  name: string;
  label: string;
  labelKey?: EditKey;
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
      <Editable
        as="label"
        htmlFor={name}
        k={labelKey}
        value={label}
        after={required ? <span aria-hidden="true"> *</span> : null}
      />
    </div>
  );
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
