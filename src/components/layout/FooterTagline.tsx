"use client";

import { useEditable, useEditValue } from "@/components/edit/EditContext";

/**
 * The tagline at the bottom of the footer, shown when `layout.footer.show_tagline` is on. The
 * element carries the switch zone; its text is `identity.tagline`.
 */
export function FooterTagline({ show, tagline }: { show: boolean; tagline: string }) {
  const [visible, attrs] = useEditable("layout.footer.show_tagline", show);
  const text = useEditValue("settings.identity.tagline", tagline);
  return visible ? <span {...attrs}>{text}.</span> : null;
}
