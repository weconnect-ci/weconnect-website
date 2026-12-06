import { Editable } from "@/components/edit/Editable";
import { Faq } from "@/components/join/Faq";
import { DuesForm } from "@/components/payments/DuesForm";
import { PageHero } from "@/components/ui/PageHero";
import { getPage, getSite } from "@/lib/api/queries";
import { heroKeys } from "@/lib/edit/keys";
import { pageMetadata } from "@/lib/metadata";
import { renderSections, sectionContent } from "@/lib/sections";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("dues")]);
  return pageMetadata(page.seo, "/cotisation", site);
}

/**
 * `/cotisation` (ARCHITECTURE §13 step 11): the member finds their dues with their code and phone,
 * then pays what is left online. In the sitemap (`in_sitemap`), indexed like the other pages.
 */
export default async function DuesPage() {
  const [site, page] = await Promise.all([getSite(), getPage("dues")]);
  const dues = sectionContent(page, "dues");

  return (
    <>
      {renderSections(
        page.sections,
        {
          hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} edit={heroKeys("dues.hero", content.buttons.length)} />,
          lookup: (content) => (
            <section className="section register-section dues-section" aria-labelledby="dues-title">
              <div className="container register">
                <div className="register-intro">
                  <Editable as="h2" id="dues-title" className="register-title" k="dues.lookup.title" value={content.title} />
                  <Editable as="p" className="register-lead" k="dues.lookup.intro" value={content.intro} />
                </div>
                <div className="register-card">
                  <DuesForm
                    apiUrl={process.env.WC_PUBLIC_API_URL ?? ""}
                    content={{ lookup: content, dues }}
                    errors={site.layout.errors}
                    payments={site.layout.payments}
                    privacyLabel={site.layout.ui.privacy_link_label}
                    legal={site.legal}
                  />
                </div>
              </div>
            </section>
          ),
          // The texts of the « dues » section live in the form; the section shows the FAQ.
          dues: () =>
            page.collections.faqs.length > 0 ? (
              <section className="section" aria-label={dues.title}>
                <div className="container">
                  <Faq items={page.collections.faqs} />
                </div>
              </section>
            ) : null,
        },
        page.draftOnly,
      )}
    </>
  );
}
