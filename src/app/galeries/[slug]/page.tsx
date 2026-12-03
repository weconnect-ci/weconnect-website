import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { photoCount } from "@/components/galleries/GalleryCard";
import { Editable } from "@/components/edit/Editable";
import { Reveal } from "@/components/motion/Reveal";
import { Gallery } from "@/components/ui/Gallery";
import { Icon } from "@/components/ui/Icon";
import { PageHero } from "@/components/ui/PageHero";
import { getGallery, getPage, getSite } from "@/lib/api/queries";
import { shareImage } from "@/lib/media";
import { sectionContent } from "@/lib/sections";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const gallery = await getGallery((await params).slug);
  if (!gallery) return {};
  return {
    title: gallery.title,
    ...(gallery.description ? { description: gallery.description } : {}),
    alternates: { canonical: `/galeries/${gallery.slug}` },
    ...(gallery.cover ? { openGraph: { images: [shareImage(gallery.cover)] } } : {}),
  };
}

/** One gallery and its photos in their order (§13 step 5), needed for a gallery without an event. */
export default async function GalleryPage({ params }: Props) {
  const gallery = await getGallery((await params).slug);
  if (!gallery) notFound();

  const [site, template] = await Promise.all([getSite(), getPage("galleries")]);
  const { ui } = site.layout;
  const hero = sectionContent(template, "hero");
  const list = sectionContent(template, "list");
  const { back_label } = sectionContent(template, "detail");

  return (
    <>
      <PageHero
        content={{
          kicker: hero.kicker,
          title: gallery.title,
          title_accents: [],
          lead: gallery.description ?? "",
          image: gallery.cover,
          buttons: gallery.event ? [{ label: list.event_link_label, href: `/evenements/${gallery.event.slug}` }] : [],
        }}
        scrollCue={ui.scroll_cue}
        compact
        edit={{ kicker: "galleries.hero.kicker", buttons: [{ label: "galleries.list.event_link_label" }] }}
      />

      <section className="section" aria-labelledby="gallery-photos-title">
        <div className="container">
          <Reveal className="gallery-head" y={16}>
            <Link href="/galeries" className="back-link">
              <Icon name="arrow" className="back-link-icon" strokeWidth={2.2} />
              <Editable k="galleries.detail.back_label" value={back_label} />
            </Link>
            <Editable
              as="h2"
              className="gallery-count"
              id="gallery-photos-title"
              k={gallery.items.length === 1 ? "galleries.list.items_count_one" : "galleries.list.items_count_label"}
              value={photoCount(gallery.items.length, list)}
            />
          </Reveal>
          <Gallery
            items={gallery.items}
            labels={{ close: ui.lightbox_close, previous: ui.lightbox_previous, next: ui.lightbox_next }}
          />
        </div>
      </section>
    </>
  );
}
