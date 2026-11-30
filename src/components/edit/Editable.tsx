"use client";

import { createElement, type ReactNode } from "react";
import type { EditKey } from "@/lib/edit/registry.gen";
import { useEditable, useEditItem } from "./EditContext";

type Tag = "span" | "p" | "h1" | "h2" | "h3" | "strong" | "div" | "li" | "dd" | "dt" | "label" | "legend" | "small" | "text";

type ElementProps = {
  as?: Tag;
  className?: string;
  id?: string;
  htmlFor?: string;
  "aria-hidden"?: boolean | "true";
  "aria-label"?: string;
  /** SVG `<text>` attributes. */
  x?: string | number;
  y?: string | number;
  textAnchor?: string;
};

/**
 * `<Editable k="home.hero.title" value={…} as="h1">`: the element of a text zone (§8.6). It
 * shows the value overridden by the admin and carries `data-edit` in edit mode only. `before`
 * and `after` are rendered around the text (an icon, a decorative line).
 */
export function Editable({
  k,
  value,
  as = "span",
  before,
  after,
  ...props
}: ElementProps & { k: EditKey | undefined; value: string; before?: ReactNode; after?: ReactNode }) {
  const [current, attrs] = useEditable(k, value);
  return createElement(as, { ...props, ...attrs }, before, current, after);
}

/** A whole list element: `data-edit-item="{collection}#{id}"` in edit mode only. */
export function EditableItem({
  k,
  as = "div",
  children,
  ...props
}: ElementProps & { k: EditKey | undefined; children?: ReactNode }) {
  const attrs = useEditItem(k);
  return createElement(as, { ...props, ...attrs }, children);
}

/** An element whose accessible name is a zone (`aria-label`), annotated like a text zone. */
export function EditableLabel({
  k,
  value,
  as = "div",
  children,
  ...props
}: Omit<ElementProps, "aria-label"> & { k: EditKey | undefined; value: string; children?: ReactNode }) {
  const [label, attrs] = useEditable(k, value);
  return createElement(as, { ...props, ...attrs, "aria-label": label }, children);
}
