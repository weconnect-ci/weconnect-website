import { GalleryCard } from "@/components/galleries/GalleryCard";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHero } from "@/components/ui/PageHero";
import { getGalleries, getPage, getSite } from "@/lib/api/queries";
import { heroKeys } from "@/lib/edit/keys";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("galleries")]);
  return pageMetadata(page.seo, "/galeries", site);
}

/** Every published gallery, most recent first (§13 step 5). Reached from the events page and the footer (Q14). */
export default async function GalleriesPage() {
  const [site, page, galleries] = await Promise.all([getSite(), getPage("galleries"), getGalleries()]);

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <PageHero content={content} scrollCue={site.layout.ui.scroll_cue} edit={heroKeys("galleries.hero", content.buttons.length)} />,
        list: (content) => (
          <section className="section">
            <div className="container">
              {galleries.length ? (
                <Stagger className="galleries-grid">
                  {galleries.map((gallery) => (
                    <StaggerItem key={gallery.slug}>
                      <GalleryCard gallery={gallery} labels={content} />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : (
                <EmptyState
                  title={content.empty_title}
                  text={content.empty_text}
                  icon="spark"
                  edit={{ title: "galleries.list.empty_title", text: "galleries.list.empty_text" }}
                />
              )}
            </div>
          </section>
        ),
        // Labels of the gallery page itself (`/galeries/[slug]`).
        detail: () => null,
      }, page.draftOnly)}
    </>
  );
}
