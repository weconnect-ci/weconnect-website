"use client";

import { createContext, useContext, useEffect } from "react";
import { resolveOverride } from "@/lib/edit/protocol";
import type { EditKey } from "@/lib/edit/registry.gen";

/**
 * Edit mode of the site (ARCHITECTURE §8.6). Without a provider (public site) every hook returns
 * the value it is given and no attribute: the public HTML stays clean.
 */
export type EditContextValue = {
  /** Token scope: `edit` annotates the zones, `preview` only shows the draft. */
  scope: "edit" | "preview";
  /** `data-edit` / `data-edit-item` are only added with the `edit` scope. */
  annotate: boolean;
  /** Live values received by `apply`, by key. */
  overrides: ReadonlyMap<string, unknown>;
  /** Declares a key rendered by the page (sent in `ready`); returns its cleanup. */
  register(key: string): () => void;
};

export const EditContext = createContext<EditContextValue | null>(null);

export type EditAttrs = { "data-edit"?: string; "data-edit-item"?: string };

const NO_ATTRS: EditAttrs = {};

function useRegister(context: EditContextValue | null, key: string | undefined) {
  const register = context?.register;
  useEffect(() => (register && key ? register(key) : undefined), [register, key]);
}

/**
 * Value of a zone, overridden live by the admin, and the `data-edit` attribute to spread on the
 * element that shows it (edit scope only). Always rendered through React: never as HTML.
 */
export function useEditable<T>(key: EditKey | undefined, value: T): [T, EditAttrs] {
  const context = useContext(EditContext);
  useRegister(context, key);
  if (!context || !key) return [value, NO_ATTRS];
  const override = resolveOverride(context.overrides, key);
  return [override === undefined ? value : (override as T), context.annotate ? { "data-edit": key } : NO_ATTRS];
}

/** A value that is not shown as such (an `href`, the accent words of a title): overridable, no attribute. */
export function useEditValue<T>(key: EditKey | undefined, value: T): T {
  const context = useContext(EditContext);
  useRegister(context, key);
  if (!context || !key) return value;
  const override = resolveOverride(context.overrides, key);
  return override === undefined ? value : (override as T);
}

/** `data-edit-item="{collection}#{id}"` of a list element (edit scope only). */
export function useEditItem(key: EditKey | undefined): EditAttrs {
  const context = useContext(EditContext);
  useRegister(context, key);
  return context?.annotate && key ? { "data-edit-item": key } : NO_ATTRS;
}

/**
 * Draft mode (edit or preview): animations render their final state, Lenis, the custom cursor,
 * the page curtain and the marquee stop, the pinned horizontal section becomes vertical (§8.6).
 */
export const useStill = () => useContext(EditContext) !== null;

/** Edit scope: the public forms are disabled (§8.6). */
export const useEditScope = () => useContext(EditContext)?.annotate ?? false;

/**
 * Several zones at once (a menu, a footer column): registers every key, and returns a reader
 * that gives the overridden value and the attribute of one of them, usable in a loop.
 */
export function useZones(keys: readonly (EditKey | undefined)[]) {
  const context = useContext(EditContext);
  const register = context?.register;
  const joined = keys.filter(Boolean).join("|");
  useEffect(() => {
    if (!register || joined === "") return;
    const cleanups = joined.split("|").map((key) => register(key));
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [register, joined]);

  return <T,>(key: EditKey | undefined, value: T): [T, EditAttrs] => {
    if (!context || !key) return [value, NO_ATTRS];
    const override = resolveOverride(context.overrides, key);
    return [override === undefined ? value : (override as T), context.annotate ? { "data-edit": key } : NO_ATTRS];
  };
}
