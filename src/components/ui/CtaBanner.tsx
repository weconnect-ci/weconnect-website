import { Editable } from "@/components/edit/Editable";
import { EditableLink, EditableSection } from "@/components/edit/EditableLink";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { CtaRing } from "@/components/ui/CtaRing";
import { Icon } from "@/components/ui/Icon";
import { NetworkCanvas } from "@/components/ui/NetworkCanvas";
import { Parallax } from "@/components/motion/Parallax";
import { PhotoBackdrop } from "@/components/ui/Photo";
import type { CtaKeys } from "@/lib/edit/keys";
import type { CtaContent } from "@/lib/types";

/** Closing call-to-action with a rotating, magnetic round button. */
export function CtaBanner({
  content,
  tagline,
  edit,
}: {
  content: CtaContent;
  /** `identity.tagline`, repeated around the round button. */
  tagline: string;
  /** Zones of the banner (`ctaKeys("about.cta")`), annotated in edit mode. */
  edit?: CtaKeys;
}) {
  const { title, text, button_href: href, button_label: label, image } = content;

  return (
    <EditableSection className="cta-banner" aria-labelledby="cta-title" k={edit?.image}>
      <Parallax className="cta-media" offset={70}>
        <PhotoBackdrop media={image} edit={edit?.image} />
      </Parallax>
      <div className="cta-veil" aria-hidden="true" />
      <NetworkCanvas density={42000} className="network-canvas network-canvas-soft" />
      <div className="container cta-inner">
        <div>
          <SplitText as="h2" id="cta-title" text={title} className="cta-title" editKey={edit?.title} />
          <Reveal delay={0.3}>
            <Editable as="p" className="cta-text" k={edit?.text} value={text} />
          </Reveal>
        </div>

        <Reveal delay={0.2} scale={0.6} y={0}>
          <Magnetic strength={0.4}>
            <EditableLink className="cta-orb" href={href} hrefKey={edit?.href}>
              <CtaRing tagline={tagline} />
              <span className="cta-orb-core">
                <Editable as="span" k={edit?.label} value={label} />
                <Icon name="arrowUpRight" className="cta-orb-icon" strokeWidth={2.2} />
              </span>
            </EditableLink>
          </Magnetic>
        </Reveal>
      </div>
    </EditableSection>
  );
}
