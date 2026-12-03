import { ActivityStack } from "@/components/home/ActivityStack";
import { BranchesScroller } from "@/components/home/BranchesScroller";
import { Highlights } from "@/components/home/Highlights";
import { HomeHero } from "@/components/home/HomeHero";
import { Manifesto } from "@/components/home/Manifesto";
import { MentorshipFlow } from "@/components/home/MentorshipFlow";
import { Partners } from "@/components/home/Partners";
import { PhotoMosaic } from "@/components/home/PhotoMosaic";
import { Testimonials } from "@/components/home/Testimonials";
import { Board } from "@/components/about/Board";
import { Marquee } from "@/components/motion/Marquee";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { getPage, getSite } from "@/lib/api/queries";
import { ctaKeys } from "@/lib/edit/keys";
import { pageMetadata } from "@/lib/metadata";
import { renderSections } from "@/lib/sections";
import type { Activity } from "@/lib/types";

export async function generateMetadata() {
  const [site, page] = await Promise.all([getSite(), getPage("home")]);
  return pageMetadata(page.seo, "/", site);
}

/** Featured activities, in the order of the reference field. */
const featuredActivities = (activities: Activity[], ids: number[]) =>
  ids.flatMap((id) => activities.filter((a) => a.id === id));

export default async function HomePage() {
  const [site, page] = await Promise.all([getSite(), getPage("home")]);
  const { ui } = site.layout;
  const { collections, relations } = page;

  return (
    <>
      {renderSections(page.sections, {
        hero: (content) => <HomeHero content={content} scrollCue={ui.scroll_cue} />,
        marquee: () => (
          <Marquee
            items={collections.marquee_items.map((item) => item.text)}
            keys={collections.marquee_items.map((item) => `marquee_items#${item.id}.text` as const)}
            className="marquee-orange"
          />
        ),
        manifesto: (content) => <Manifesto content={content} />,
        mosaic: (content) => <PhotoMosaic content={content} />,
        specialties: (content) => (
          <BranchesScroller
            content={content}
            specialties={collections.specialties}
            hint={ui.hscroll_hint}
            linkLabel={ui.specialty_link}
          />
        ),
        activities: (content) => (
          <ActivityStack
            content={content}
            activities={featuredActivities(collections.activities, content.featured)}
            linkLabel={ui.activity_link}
          />
        ),
        mentorship: (content) => <MentorshipFlow content={content} steps={collections.mentorship_steps} />,
        highlights: (content) => (
          <Highlights
            content={content}
            event={relations.highlight_event}
            achievement={relations.highlight_achievement}
            ui={ui}
          />
        ),
        // Each one disappears when its list is empty (§11.10, Q19).
        testimonials: (content) => <Testimonials content={content} testimonials={collections.testimonials} />,
        partners: (content) => <Partners content={content} partners={collections.partners} prefix="home.partners" />,
        board: (content) => <Board content={content} members={relations.board} prefix="home.board" />,
        cta: (content) => <CtaBanner content={content} tagline={site.identity.tagline} edit={ctaKeys("home.cta")} />,
      }, page.draftOnly)}
    </>
  );
}
