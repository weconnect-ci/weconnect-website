import { Faq } from "@/components/join/Faq";
import { JoinForm } from "@/components/join/JoinForm";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPage, getSite } from "@/lib/api/queries";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("join")]);
  return pageMetadata(page.seo, "/rejoindre", site);
}

type ContactItem = { icon: "phone" | "mail" | "pin"; label: string; value: string; href: string | null };

export default async function JoinPage() {
  const [site, page] = await Promise.all([getSite(), getPage("join")]);
  const { contact } = site;
  const { collections } = page;

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} />,
        form: (content) => (
          <section className="section" aria-labelledby="join-title">
            <div className="container">
              <SectionHeading
                id="join-title"
                kicker={content.kicker}
                title={content.title}
                accents={content.title_accents}
              />
              <JoinForm
                content={content}
                profiles={collections.join_profiles}
                specialties={collections.specialties}
                contact={contact}
              />
            </div>
          </section>
        ),
        contact: (content) => {
          const items: ContactItem[] = [
            ...(contact.phone_display
              ? [{ icon: "phone" as const, label: content.call_label, value: contact.phone_display, href: `tel:${contact.phone_e164 ?? ""}` }]
              : []),
            ...(contact.email
              ? [{ icon: "mail" as const, label: content.write_label, value: contact.email, href: `mailto:${contact.email}` }]
              : []),
            ...(contact.city ? [{ icon: "pin" as const, label: content.find_label, value: contact.city, href: null }] : []),
          ];
          return (
            <section className="section section-blue" aria-labelledby="contact-title">
              <div className="container">
                <SectionHeading id="contact-title" tone="light" kicker={content.kicker} title={content.title} />
                <Stagger className="contact-grid">
                  {items.map((c) => (
                    <StaggerItem key={c.label}>
                      {c.href ? (
                        <a className="contact-card" href={c.href}>
                          <ContactInner {...c} />
                        </a>
                      ) : (
                        <div className="contact-card">
                          <ContactInner {...c} />
                        </div>
                      )}
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </section>
          );
        },
        faq: (content) => (
          <section className="section" aria-labelledby="faq-title">
            <div className="container faq-grid">
              <SectionHeading id="faq-title" kicker={content.kicker} title={content.title} lead={content.lead} />
              <Faq items={collections.faqs} />
            </div>
          </section>
        ),
      })}
    </>
  );
}

function ContactInner({ icon, label, value, href }: ContactItem) {
  return (
    <>
      <span className="contact-card-icon">
        <Icon name={icon} className="icon-md" />
      </span>
      <span className="contact-card-label">{label}</span>
      <strong>{value}</strong>
      {href ? <Icon name="arrowUpRight" className="contact-card-arrow" strokeWidth={2} /> : null}
    </>
  );
}
