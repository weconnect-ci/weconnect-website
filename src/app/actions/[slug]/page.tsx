import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionCard } from "@/components/actions/ActionCard";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StoryBody } from "@/components/ui/StoryBody";
import { getAchievement, getAchievements, getPage, getSite } from "@/lib/api/queries";
import { shareImage } from "@/lib/media";
import { sectionContent } from "@/lib/sections";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const achievement = await getAchievement((await params).slug);
  if (!achievement) return {};
  const image = achievement.seo.og_image ?? achievement.cover;
  return {
    title: achievement.seo.meta_title ?? achievement.title,
    description: achievement.seo.meta_description ?? achievement.excerpt,
    alternates: { canonical: `/actions/${achievement.slug}` },
    ...(image ? { openGraph: { images: [shareImage(image)] } } : {}),
  };
}

export default async function ActionPage({ params }: Props) {
  const achievement = await getAchievement((await params).slug);
  if (!achievement) notFound();

  const [site, template, list] = await Promise.all([getSite(), getPage("achievement_detail"), getAchievements()]);
  const { ui } = site.layout;
  const labels = sectionContent(template, "labels");
  const others = list.data.filter((a) => a.slug !== achievement.slug).slice(0, 2);

  return (
    <>
      <PageHero
        content={{
          kicker: `${labels.kicker_prefix} · ${achievement.category.name}`,
          title: achievement.title,
          title_accents: [],
          lead: achievement.excerpt,
          image: achievement.cover,
          buttons: achievement.link ? [{ label: achievement.link.label, href: achievement.link.url }] : [],
        }}
        scrollCue={ui.scroll_cue}
        compact
        edit={{ kicker: "achievement_detail.labels.kicker_prefix" }}
      />

      <StoryBody
        bodyHtml={achievement.body_html}
        highlights={achievement.highlights}
        gallery={achievement.gallery?.items}
        galleryKicker={ui.gallery_kicker}
        lightboxLabels={{ close: ui.lightbox_close, previous: ui.lightbox_previous, next: ui.lightbox_next }}
        back={{ href: "/actions", label: labels.back_label, editKey: "achievement_detail.labels.back_label" }}
        meta={[
          { icon: "spark", label: labels.meta_category, labelKey: "achievement_detail.labels.meta_category", value: achievement.category.name },
          ...(achievement.period_label
            ? [
                {
                  icon: "calendar" as const,
                  label: labels.meta_period,
                  labelKey: "achievement_detail.labels.meta_period" as const,
                  value: achievement.period_label,
                },
              ]
            : []),
          {
            icon: "users",
            label: labels.meta_owner_label,
            labelKey: "achievement_detail.labels.meta_owner_label",
            value: labels.meta_owner_value,
            valueKey: "achievement_detail.labels.meta_owner_value",
          },
        ]}
      />

      {others.length ? (
        <section className="section section-fog" aria-labelledby="others-title">
          <div className="container">
            <SectionHeading
              id="others-title"
              kicker={labels.others_kicker}
              title={labels.others_title}
              edit={{ kicker: "achievement_detail.labels.others_kicker", title: "achievement_detail.labels.others_title" }}
            />
            <Stagger className="actions-grid">
              {others.map((a) => (
                <StaggerItem key={a.slug}>
                  <ActionCard achievement={a} ctaLabel={ui.achievement_card_cta} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}
    </>
  );
}
