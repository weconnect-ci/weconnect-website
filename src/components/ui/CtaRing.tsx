"use client";

import { useEditable } from "@/components/edit/EditContext";

/** The tagline (`identity.tagline`) written twice around the round button of `CtaBanner`. */
export function CtaRing({ tagline }: { tagline: string }) {
  const [value, attrs] = useEditable("settings.identity.tagline", tagline);
  const ring = value.toUpperCase();
  return (
    <svg className="cta-orb-ring" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <path id="cta-circle" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
      </defs>
      <text {...attrs}>
        <textPath href="#cta-circle" textLength="486" lengthAdjust="spacing">
          {`${ring} · ${ring} ·`}
        </textPath>
      </text>
    </svg>
  );
}
