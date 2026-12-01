"use client";

import { Editable, EditableItem } from "@/components/edit/Editable";
import { useEditable } from "@/components/edit/EditContext";
import { MediaImage } from "@/components/ui/MediaImage";
import type { EditKey } from "@/lib/edit/registry.gen";
import { fillTemplate } from "@/lib/format";
import type { Partner } from "@/lib/types";

/**
 * A partner: its logo, its name, a short description. The card is a link only when the partner
 * has a site; its accessible name is the `link_label` template (« Site de {name} »), which
 * contains the visible name (WCAG 2.5.3). Logo, link and texts are zones of the editor.
 */
export function PartnerCard({ partner, linkLabel, linkLabelKey }: { partner: Partner; linkLabel: string; linkLabelKey: EditKey }) {
  const [url, urlAttrs] = useEditable(`partners#${partner.id}.url`, partner.url ?? "");
  const [logo, logoAttrs] = useEditable(`partners#${partner.id}.logo`, partner.logo);
  const [name] = useEditable(`partners#${partner.id}.name`, partner.name);
  const [label, labelAttrs] = useEditable(linkLabelKey, linkLabel);

  const inner = (
    <>
      <span className="partner-logo" {...logoAttrs}>
        {logo ? (
          <MediaImage media={logo} alt="" fill sizes="(min-width: 1100px) 220px, (min-width: 640px) 30vw, 45vw" focal={false} style={{ objectFit: "contain" }} />
        ) : null}
      </span>
      <Editable as="span" className="partner-name" k={`partners#${partner.id}.name`} value={partner.name} aria-hidden={url ? true : undefined} />
      {url ? (
        <span className="sr-only" {...labelAttrs}>
          {fillTemplate(label, { name })}
        </span>
      ) : null}
    </>
  );

  return (
    <EditableItem as="li" className="partner" k={`partners#${partner.id}`}>
      {url ? (
        <a className="partner-card" href={url} rel="noopener noreferrer" {...urlAttrs}>
          {inner}
          <svg className="partner-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </a>
      ) : (
        <div className="partner-card" {...urlAttrs}>
          {inner}
        </div>
      )}
      {partner.description ? (
        <Editable as="p" className="partner-text" k={`partners#${partner.id}.description`} value={partner.description} />
      ) : null}
    </EditableItem>
  );
}
