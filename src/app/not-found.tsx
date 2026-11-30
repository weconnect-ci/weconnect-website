import { PageHero } from "@/components/ui/PageHero";
import { getPage, getSite } from "@/lib/content-source";
import { sectionContent } from "@/lib/sections";

export default async function NotFound() {
  const [site, page] = await Promise.all([getSite(), getPage("not_found")]);
  return <PageHero content={sectionContent(page, "hero")} scrollCue={site.layout.ui.scroll_cue} />;
}
