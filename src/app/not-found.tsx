import { PageHero } from "@/components/ui/PageHero";
import { getPage, getSite } from "@/lib/api/queries";
import { heroKeys } from "@/lib/edit/keys";
import { sectionContent } from "@/lib/sections";

/** Title of the 404 from its `page_seo` row (C6), shown in the tab only. */
export async function generateMetadata() {
  const { seo } = await getPage("not_found");
  return seo.meta_title ? { title: seo.meta_title } : {};
}

export default async function NotFound() {
  const [site, page] = await Promise.all([getSite(), getPage("not_found")]);
  const hero = sectionContent(page, "hero");
  return <PageHero content={hero} scrollCue={site.layout.ui.scroll_cue} edit={heroKeys("not_found.hero", hero.buttons.length)} />;
}
