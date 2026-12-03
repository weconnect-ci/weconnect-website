import Link from "next/link";
import type { ReactNode } from "react";
import { Editable } from "@/components/edit/Editable";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Gallery, type LightboxLabels } from "@/components/ui/Gallery";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import type { EditKey } from "@/lib/edit/registry.gen";
import type { GalleryItem } from "@/lib/types";

/** A fact of the aside; its label (and a value that is a label) can be zones. */
type Meta = {
  icon: "calendar" | "pin" | "spark" | "users";
  label: string;
  value: string;
  labelKey?: EditKey;
  valueKey?: EditKey;
};

/** Shared body for event and action detail pages: text, facts aside, highlights, gallery. */
export function StoryBody({
  bodyHtml,
  meta,
  highlights,
  gallery,
  galleryKicker,
  lightboxLabels,
  back,
  notice,
  aside,
}: {
  /** Sanitised HTML served by the API (`body_html`). */
  bodyHtml: string;
  meta: Meta[];
  highlights?: string[];
  gallery?: GalleryItem[];
  /** `layout.ui.gallery_kicker` */
  galleryKicker: string;
  lightboxLabels: LightboxLabels;
  back: { href: string; label: string; editKey?: EditKey };
  /** Shown above the text (cancelled event). */
  notice?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <>
      <section className="section">
        <div className="container story-grid">
          <div className="story-main">
            <Reveal y={16}>
              <Link href={back.href} className="back-link">
                <Icon name="arrow" className="back-link-icon" strokeWidth={2.2} />
                <Editable k={back.editKey} value={back.label} />
              </Link>
            </Reveal>
            {notice ? <Reveal y={12}>{notice}</Reveal> : null}
            {/* Sanitised HTML through the allow-list of §11.4; the first paragraph is the lead. */}
            <RichText
              html={bodyHtml}
              leadClassName="story-lead"
              renderBlock={(block, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  {block}
                </Reveal>
              )}
            />
            {highlights?.length ? (
              <Stagger as="ul" className="check-list story-highlights">
                {highlights.map((h) => (
                  <StaggerItem as="li" key={h}>
                    <Icon name="check" className="check-icon" strokeWidth={2.4} />
                    {h}
                  </StaggerItem>
                ))}
              </Stagger>
            ) : null}
          </div>

          <Reveal className="story-aside" delay={0.15}>
            <dl className="story-facts">
              {meta.map((m) => (
                <div key={m.label}>
                  <Editable as="dt" k={m.labelKey} value={m.label} before={<Icon name={m.icon} className="icon-sm" />} />
                  <Editable as="dd" k={m.valueKey} value={m.value} />
                </div>
              ))}
            </dl>
            {aside}
          </Reveal>
        </div>
      </section>

      {gallery && gallery.length > 1 ? (
        <section className="section section-fog" aria-labelledby="gallery-title">
          <div className="container">
            <Editable
              as="h2"
              className="kicker"
              id="gallery-title"
              k="layout.ui.gallery_kicker"
              value={galleryKicker}
              before={<span className="kicker-line" aria-hidden="true" />}
            />
            <Gallery items={gallery} labels={lightboxLabels} />
          </div>
        </section>
      ) : null}
    </>
  );
}
