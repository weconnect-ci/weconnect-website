import { Editable } from "@/components/edit/Editable";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { initials } from "@/lib/format";
import { headingKeys } from "@/lib/edit/keys";
import type { PageSections, Testimonial } from "@/lib/types";

/**
 * Témoignages (Q19, A.1): alumni, mentors and partners in their own words. One intention: let
 * peers speak. Quotes are typographic, not cards; the section is not rendered without a
 * published testimonial (the API only serves those with consent, §11.10).
 */
export function Testimonials({
  content,
  testimonials,
}: {
  content: PageSections["home"]["testimonials"];
  testimonials: Testimonial[];
}) {
  if (testimonials.length === 0) return null;

  return (
    <section className="section testimonials" aria-labelledby="testimonials-title">
      <div className="container testimonials-grid">
        <SectionHeading
          id="testimonials-title"
          className="testimonials-head"
          kicker={content.kicker}
          title={content.title}
          accents={content.title_accents}
          lead={content.lead}
          edit={headingKeys("home.testimonials")}
        />
        <Stagger as="ul" className={`quotes${testimonials.length === 1 ? " quotes-single" : ""}`} stagger={0.12}>
          {testimonials.map((t) => (
            <StaggerItem as="li" key={t.id} className="quote" editItem={`testimonials#${t.id}`}>
              <figure>
                <span className="quote-mark" aria-hidden="true">
                  <svg viewBox="0 0 50 36" fill="currentColor" focusable="false">
                    <path d="M0 36V22.3C0 9.6 6.3 2.2 18.9 0l2.2 5.1C14.4 7 11 11.2 10.7 17.5H20V36H0Zm27.9 0V22.3C27.9 9.6 34.2 2.2 46.8 0L49 5.1c-6.7 1.9-10.1 6.1-10.4 12.4h9.3V36H27.9Z" />
                  </svg>
                </span>
                <blockquote>
                  <Editable as="p" className="quote-text" k={`testimonials#${t.id}.quote`} value={t.quote} />
                </blockquote>
                <figcaption className="quote-author">
                  {t.photo ? (
                    <Photo
                      media={t.photo}
                      className="quote-avatar"
                      sizes="64px"
                      parallax={0}
                      reveal={false}
                      decorative
                      edit={`testimonials#${t.id}.photo`}
                    />
                  ) : (
                    <span className="quote-avatar quote-initials" aria-hidden="true">
                      {initials(t.author_name)}
                    </span>
                  )}
                  <span className="quote-who">
                    <Editable as="strong" className="quote-name" k={`testimonials#${t.id}.author_name`} value={t.author_name} />
                    {t.author_role ? (
                      <Editable as="span" className="quote-role" k={`testimonials#${t.id}.author_role`} value={t.author_role} />
                    ) : null}
                  </span>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
