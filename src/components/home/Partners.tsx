import { SectionHeading } from "@/components/ui/SectionHeading";
import { PartnerCard } from "@/components/home/PartnerCard";
import { Stagger } from "@/components/motion/Reveal";
import { headingKeys, type PrefixWith } from "@/lib/edit/keys";
import type { Partner, PartnersContent } from "@/lib/types";

/** Sections « Partenaires » of the registry (home, and the activities page where it is hidden at first). */
export type PartnersPrefix = PrefixWith<"link_label">;

/**
 * Partenaires (Q19, A.1): companies, schools and tech players that open doors with the
 * community. One intention: show who walks with us, logos first. Each logo is a link only to a
 * real site. Not rendered without a published partner (a partner is served only with its logo,
 * §11.10). No figure is ever shown.
 */
export function Partners({ content, partners, prefix }: { content: PartnersContent; partners: Partner[]; prefix: PartnersPrefix }) {
  if (partners.length === 0) return null;

  return (
    <section className="section section-fog partners" aria-labelledby={`${prefix.replace(".", "-")}-title`}>
      <div className="container">
        <SectionHeading
          id={`${prefix.replace(".", "-")}-title`}
          kicker={content.kicker}
          title={content.title}
          accents={content.title_accents}
          lead={content.lead}
          edit={headingKeys(prefix)}
        />
        <Stagger as="ul" className={`partner-grid partner-grid-${Math.min(partners.length, 4)}`} stagger={0.06}>
          {partners.map((partner) => (
            <PartnerCard key={partner.id} partner={partner} linkLabel={content.link_label} linkLabelKey={`${prefix}.link_label`} />
          ))}
        </Stagger>
      </div>
    </section>
  );
}
