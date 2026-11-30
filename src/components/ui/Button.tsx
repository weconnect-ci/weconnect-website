"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEditable, useEditValue } from "@/components/edit/EditContext";
import type { EditKey } from "@/lib/edit/registry.gen";
import { Magnetic } from "@/components/motion/Magnetic";
import { Icon } from "@/components/ui/Icon";

type Variant = "primary" | "ghost" | "blue" | "outline";

/** Pill link with a sliding arrow; magnetic on desktop. */
export function ButtonLink({
  href: target,
  children,
  variant = "primary",
  arrow = true,
  magnetic = true,
  edit,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  arrow?: boolean;
  magnetic?: boolean;
  /** Zones of the label (`data-edit`) and of the link target, in edit mode. */
  edit?: { label?: EditKey; href?: EditKey };
}) {
  const [label, attrs] = useEditable(edit?.label, children);
  const href = useEditValue(edit?.href, target);
  const external = /^(tel:|mailto:|https?:)/.test(href);
  const className = `btn btn-${variant}`;
  const content = (
    <>
      <span className="btn-label">{label}</span>
      {arrow ? (
        <span className="btn-arrow" aria-hidden="true">
          <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
          <Icon name="arrow" className="btn-arrow-icon" strokeWidth={2.2} />
        </span>
      ) : null}
    </>
  );

  const link = external ? (
    <a className={className} href={href} {...attrs}>
      {content}
    </a>
  ) : (
    <Link className={className} href={href} {...attrs}>
      {content}
    </Link>
  );

  return magnetic ? <Magnetic strength={0.25}>{link}</Magnetic> : link;
}
