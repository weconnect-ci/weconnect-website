import { fieldMetaOf, ICON_NAMES, type EditKey, type FieldMeta } from "./registry.gen";

/**
 * postMessage protocol between the admin and the site (ARCHITECTURE §8.4), without React nor
 * DOM so that it can be unit tested.
 *
 * Envelope: { ns: "wc-edit", v: 1, ch: "<channel of the token>", type, payload }.
 * Site → admin: ready, select, hover, navigate, expired, error.
 * Admin → site: init, apply, revert, refresh, highlight, clear, mode.
 *
 * Checks on every message received: exact origin (WC_ADMIN_ORIGIN, no normalisation), source =
 * the parent window, same ns, v and ch, a known type, and nothing but `init` before the
 * handshake. For `apply`: a key of the current page, a value of 20 KB at most, of the type of
 * its field, images only from WC_MEDIA_ORIGIN. Anything else is ignored without error. Every
 * message sent names its target origin: never "*".
 */

export const EDIT_NAMESPACE = "wc-edit";
export const EDIT_PROTOCOL_VERSION = 1;
/** Largest `apply` value accepted, serialised as JSON (§8.4). */
export const MAX_VALUE_BYTES = 20 * 1024;

export const SITE_MESSAGES = ["ready", "select", "hover", "navigate", "expired", "error"] as const;
export const ADMIN_MESSAGES = ["init", "apply", "revert", "refresh", "highlight", "clear", "mode"] as const;

export type SiteMessageType = (typeof SITE_MESSAGES)[number];
export type AdminMessageType = (typeof ADMIN_MESSAGES)[number];

export type Rect = { x: number; y: number; w: number; h: number };

export type SitePayloads = {
  ready: { path: string; title: string; registryHash: string; keys: string[] };
  select: { key: string; kind: "field" | "item" | "record"; rect: Rect };
  hover: { key: string | null; rect: Rect | null };
  navigate: { path: string };
  expired: Record<string, never>;
  error: { code: string; message: string };
};

export type AdminMessage =
  | { type: "init"; payload: { mode: "edit" | "preview" } }
  | { type: "apply"; payload: { key: EditKey; value: unknown } }
  | { type: "revert"; payload: { key: EditKey } }
  | { type: "refresh"; payload: Record<string, never> }
  | { type: "highlight"; payload: { key: EditKey } }
  | { type: "clear"; payload: Record<string, never> }
  | { type: "mode"; payload: { editing: boolean } };

export type Envelope<T extends string = string, P = unknown> = {
  ns: typeof EDIT_NAMESPACE;
  v: typeof EDIT_PROTOCOL_VERSION;
  ch: string;
  type: T;
  payload: P;
};

export function envelope<T extends SiteMessageType>(channel: string, type: T, payload: SitePayloads[T]): Envelope<T, SitePayloads[T]> {
  return { ns: EDIT_NAMESPACE, v: EDIT_PROTOCOL_VERSION, ch: channel, type, payload };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Shape of an admin message on this channel, or `null` (the message is then ignored). */
export function parseAdminMessage(data: unknown, channel: string): AdminMessage | null {
  if (!isObject(data)) return null;
  if (data.ns !== EDIT_NAMESPACE || data.v !== EDIT_PROTOCOL_VERSION || data.ch !== channel) return null;
  if (typeof data.type !== "string" || !(ADMIN_MESSAGES as readonly string[]).includes(data.type)) return null;
  const payload = data.payload ?? {};
  if (!isObject(payload)) return null;

  switch (data.type as AdminMessageType) {
    case "init":
      return payload.mode === "edit" || payload.mode === "preview" ? { type: "init", payload: { mode: payload.mode } } : null;
    case "apply":
      return typeof payload.key === "string" && "value" in payload
        ? { type: "apply", payload: { key: payload.key as EditKey, value: payload.value } }
        : null;
    case "revert":
    case "highlight":
      return typeof payload.key === "string" ? { type: data.type as "revert", payload: { key: payload.key as EditKey } } : null;
    case "mode":
      return typeof payload.editing === "boolean" ? { type: "mode", payload: { editing: payload.editing } } : null;
    case "refresh":
    case "clear":
      return { type: data.type as "refresh", payload: {} };
  }
}

/** JSON size in bytes, or `Infinity` for a value that cannot be serialised. */
export function jsonBytes(value: unknown): number {
  try {
    const json = JSON.stringify(value);
    return json === undefined ? Infinity : new TextEncoder().encode(json).length;
  } catch {
    return Infinity;
  }
}

/** Links a site value may take: an internal path, an anchor, https, mailto or tel (§8.1 `link`). */
export function isSafeLink(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return false;
  return /^\/(?!\/)/.test(value) || /^#/.test(value) || /^(https:\/\/|mailto:|tel:)/i.test(value);
}

const PLACEHOLDER = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/;

/** A `Media` object whose every URL starts with WC_MEDIA_ORIGIN (§8.4), or `null` (no image). */
export function isAllowedMedia(value: unknown, mediaOrigin: string | null): boolean {
  if (value === null) return true;
  if (!isObject(value) || !mediaOrigin) return false;
  const fromMedia = (url: unknown) => typeof url === "string" && url.startsWith(`${mediaOrigin}/`);
  const variants = value.variants;
  if (!isObject(variants)) return false;
  const urls = Object.values(variants).map((variant) => (isObject(variant) ? variant.url : null));
  if (urls.length === 0 || !urls.every(fromMedia)) return false;
  if (value.share !== null && value.share !== undefined && !(isObject(value.share) && fromMedia(value.share.url))) return false;
  if (value.placeholder !== null && value.placeholder !== undefined && !(typeof value.placeholder === "string" && PLACEHOLDER.test(value.placeholder))) {
    return false;
  }
  return typeof value.alt === "string" && typeof value.width === "number" && typeof value.height === "number" && isObject(value.focal);
}

/** Field metadata of a key, list items included (`buttons.1.label` → `buttons.#.label`). */
export type MetaOf = (key: string) => FieldMeta | undefined;

export const registryMetaOf: MetaOf = (key) => fieldMetaOf(key as EditKey);

/**
 * Whether `value` fits the field of `key`: the type of §8.1, recursively for lists. A list item
 * with sub-fields is checked field by field (`buttons.#.label`, `buttons.#.href`).
 */
export function isValidValue(key: string, value: unknown, mediaOrigin: string | null, metaOf: MetaOf = registryMetaOf): boolean {
  const meta = metaOf(key);
  if (!meta) return false;
  switch (meta.type) {
    case "text":
    case "textarea":
      return typeof value === "string";
    case "link":
      return value === "" || isSafeLink(value);
    case "accents":
      return Array.isArray(value) && value.every((word) => typeof word === "string");
    case "icon":
      return typeof value === "string" && (ICON_NAMES as readonly string[]).includes(value);
    case "image":
      return isAllowedMedia(value, mediaOrigin);
    case "reference":
      return Array.isArray(value) && value.every((id) => Number.isInteger(id));
    case "list":
      return (
        Array.isArray(value) &&
        value.every((item, index) => {
          const itemKey = `${key}.${index}`;
          if (metaOf(itemKey)) return isValidValue(itemKey, item, mediaOrigin, metaOf);
          return isObject(item) && Object.entries(item).every(([sub, subValue]) => isValidValue(`${itemKey}.${sub}`, subValue, mediaOrigin, metaOf));
        })
      );
    default:
      // email, phone, select, boolean… are not previewed live: the admin refreshes after saving.
      return typeof value === "string" || typeof value === "boolean";
  }
}

/**
 * Value of `key` in the local overrides: the key itself, or the item of an overridden list
 * (`home.hero.buttons` overrides `home.hero.buttons.1.label`). `undefined` if none applies.
 */
export function resolveOverride(overrides: ReadonlyMap<string, unknown>, key: string): unknown {
  if (overrides.has(key)) return overrides.get(key);
  const parts = key.split(".");
  for (let end = parts.length - 1; end >= 1; end--) {
    const base = parts.slice(0, end).join(".");
    if (!overrides.has(base)) continue;
    let value: unknown = overrides.get(base);
    for (const part of parts.slice(end)) {
      if (Array.isArray(value) && /^\d+$/.test(part)) value = value[Number(part)];
      else if (isObject(value)) value = value[part];
      else return undefined;
    }
    return value;
  }
  return undefined;
}

/**
 * A key the admin may address on this page: one rendered by the page (`data-edit`, or a hidden
 * companion such as an `href`), or the list that holds one (§8.1: list items are saved whole).
 */
export function isPageKey(key: string, pageKeys: ReadonlySet<string>): boolean {
  if (pageKeys.has(key)) return true;
  for (const rendered of pageKeys) if (rendered.startsWith(`${key}.`)) return true;
  return false;
}
