import { PaymentVerify } from "@/components/payments/PaymentVerify";
import { PageHero } from "@/components/ui/PageHero";
import { getPage, getSite } from "@/lib/api/queries";
import { heroKeys } from "@/lib/edit/keys";
import { pageMetadata } from "@/lib/metadata";
import { renderSections, sectionContent } from "@/lib/sections";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("dues_verify")]);
  return pageMetadata(page.seo, "/cotisation/verifier", site);
}

/**
 * `/cotisation/verifier` (ARCHITECTURE §13 step 11): « Vérifier un paiement » by its reference, and
 * the history of a phone. In the sitemap (`in_sitemap`).
 */
export default async function PaymentVerifyPage() {
  const [site, page] = await Promise.all([getSite(), getPage("dues_verify")]);
  const result = sectionContent(page, "result");

  return (
    <>
      {renderSections(
        page.sections,
        {
          hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} edit={heroKeys("dues_verify.hero", content.buttons.length)} />,
          form: (content) => (
            <section className="section register-section dues-section" aria-label={content.submit_label}>
              <div className="container dues-narrow">
                <div className="register-card">
                  <PaymentVerify apiUrl={process.env.WC_PUBLIC_API_URL ?? ""} content={{ form: content, result }} errors={site.layout.errors} />
                </div>
              </div>
            </section>
          ),
          // The texts of the « result » section are used by the form above.
          result: () => null,
        },
        page.draftOnly,
      )}
    </>
  );
}
