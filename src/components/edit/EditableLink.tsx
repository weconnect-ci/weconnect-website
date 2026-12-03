"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { EditKey } from "@/lib/edit/registry.gen";
import { useEditable, useEditValue } from "./EditContext";

/**
 * A link whose label and/or target are zones: the label carries `data-edit` (edit mode) and both
 * follow the admin's live values. `children` are rendered after the label (an icon).
 */
export function EditableLink({
  href,
  hrefKey,
  label,
  labelKey,
  className,
  children,
  ...props
}: {
  href: string;
  hrefKey?: EditKey;
  label?: string;
  labelKey?: EditKey;
  className?: string;
  children?: ReactNode;
  "aria-current"?: "page";
  onClick?: () => void;
}) {
  const target = useEditValue(hrefKey, href);
  const [text, attrs] = useEditable(labelKey, label);
  const content = (
    <>
      {text}
      {children}
    </>
  );
  return /^(tel:|mailto:|https?:|#)/.test(target) ? (
    <a className={className} href={target} {...props} {...attrs}>
      {content}
    </a>
  ) : (
    <Link className={className} href={target} {...props} {...attrs}>
      {content}
    </Link>
  );
}

/**
 * A section whose background photo is a zone: the photo sits under a veil, so the section
 * itself carries `data-edit` and receives the click; its texts carry their own zones.
 */
export function EditableSection({
  k,
  children,
  ...props
}: {
  k: EditKey | undefined;
  className?: string;
  id?: string;
  "aria-labelledby"?: string;
  children: ReactNode;
}) {
  const [, attrs] = useEditable(k, null);
  return (
    <section {...props} {...attrs}>
      {children}
    </section>
  );
}
