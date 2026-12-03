/**
 * Formatting utilities shared by the pages and the components. They stay after F4.
 * API dates are ISO 8601 in UTC; Abidjan is UTC+0 all year, so UTC is the local time.
 */
const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const monthFormat = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });

/** « 14 mars 2027 » */
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

/** { day: "14", month: "mars", year: "2027" } for date badges. */
export const dateParts = (iso: string) => {
  const d = new Date(iso);
  return {
    day: String(d.getUTCDate()).padStart(2, "0"),
    month: monthFormat.format(d),
    year: String(d.getUTCFullYear()),
  };
};

const clock = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getUTCHours()).padStart(2, "0")}h${String(d.getUTCMinutes()).padStart(2, "0")}`;
};

/** « 18h00 – 21h00 », « 18h00 », or `null` for a date without a time (midnight). */
export const formatTimeRange = (startsAt: string, endsAt: string | null) => {
  const start = new Date(startsAt);
  if (start.getUTCHours() === 0 && start.getUTCMinutes() === 0 && !endsAt) return null;
  return endsAt ? `${clock(startsAt)} – ${clock(endsAt)}` : clock(startsAt);
};

/** Two-digit rank shown before an item (« 01 »), computed from its position. */
export const rank = (index: number) => String(index + 1).padStart(2, "0");

/** Replaces `{name}` placeholders of a registry text (`{year}`, `{n}`…). */
export const fillTemplate = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));

/** Initials of a name (« Aïcha Koné » → « AK »), for a portrait without photo. */
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toLocaleUpperCase("fr-FR"))
    .join("");

const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** « 5 000 F CFA » (francs CFA, sans décimales, espaces insécables). */
export const formatFcfa = (amount: number) => `${fcfa.format(amount)} F CFA`;
