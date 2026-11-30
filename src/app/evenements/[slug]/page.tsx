import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Countdown } from "@/components/events/Countdown";
import { countdownLabels, EventCard, eventPlace, eventWhen } from "@/components/events/EventCard";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StoryBody } from "@/components/ui/StoryBody";
import { getEvent, getEvents, getPage, getSite } from "@/lib/content-source";
import { eventJsonLd, jsonLd } from "@/lib/json-ld";
import { mediaSrc } from "@/lib/media";
import { sectionContent } from "@/lib/sections";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getEvents({ scope: "all" })).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  if (!event) return {};
  return {
    title: event.seo.meta_title ?? event.title,
    description: event.seo.meta_description ?? event.excerpt,
    alternates: { canonical: `/evenements/${event.slug}` },
    ...(event.cover ? { openGraph: { images: [mediaSrc(event.seo.og_image ?? event.cover)] } } : {}),
  };
}

export default async function EventPage({ params }: Props) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();

  const [site, template, all] = await Promise.all([
    getSite(),
    getPage("event_detail"),
    getEvents({ scope: "all" }),
  ]);
  const { ui } = site.layout;
  const labels = sectionContent(template, "labels");
  const upcoming = event.temporal === "upcoming";
  const others = all.filter((e) => e.slug !== event.slug).slice(0, 3);
  const structuredData = eventJsonLd(event, site);
  const when = eventWhen(event, ui.date_tbc);
  const place = eventPlace(event);
  const register =
    upcoming && event.registration.mode === "external" ? event.registration.external_url : null;
  const status = upcoming ? labels.kicker_upcoming : labels.kicker_past;

  return (
    <>
      {structuredData ? <script {...jsonLd(structuredData)} /> : null}
      <PageHero
        content={{
          kicker: event.category ? `${status} · ${event.category.name}` : status,
          title: event.title,
          title_accents: [],
          lead: event.excerpt,
          image: event.cover,
          buttons: register ? [{ label: labels.register_label, href: register }] : [],
        }}
        scrollCue={ui.scroll_cue}
        compact
      />

      <StoryBody
        bodyHtml={event.body_html}
        back={{ href: "/evenements", label: labels.back_label }}
        gallery={event.galleries.flatMap((g) => g.items)}
        galleryKicker={ui.gallery_kicker}
        lightboxLabels={{ close: ui.lightbox_close, previous: ui.lightbox_previous, next: ui.lightbox_next }}
        meta={[
          { icon: "calendar", label: labels.meta_date, value: `${when.date}${when.time ? ` · ${when.time}` : ""}` },
          ...(place ? [{ icon: "pin" as const, label: labels.meta_place, value: place }] : []),
          // Shows the category, as today: format labels (in person, online…) come with F7.
          ...(event.category ? [{ icon: "spark" as const, label: labels.meta_format, value: event.category.name }] : []),
        ]}
        aside={upcoming && event.starts_at ? <Countdown startsAt={event.starts_at} labels={countdownLabels(ui)} /> : null}
      />

      {others.length ? (
        <section className="section" aria-labelledby="others-title">
          <div className="container">
            <SectionHeading id="others-title" kicker={labels.others_kicker} title={labels.others_title} />
            <Stagger className="events-grid">
              {others.map((e) => (
                <StaggerItem key={e.slug}>
                  <EventCard event={e} labels={ui} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}
    </>
  );
}
