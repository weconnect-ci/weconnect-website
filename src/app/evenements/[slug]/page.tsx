import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Countdown } from "@/components/events/Countdown";
import { countdownLabels, EventCard, eventPlace, eventWhen } from "@/components/events/EventCard";
import { RegistrationForm } from "@/components/events/RegistrationForm";
import { TicketList } from "@/components/events/TicketList";
import { Editable } from "@/components/edit/Editable";
import { Icon } from "@/components/ui/Icon";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StoryBody } from "@/components/ui/StoryBody";
import { getEvent, getEvents, getPage, getSite } from "@/lib/api/queries";
import { eventJsonLd, jsonLd } from "@/lib/json-ld";
import { shareImage } from "@/lib/media";
import { sectionContent } from "@/lib/sections";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  if (!event) return {};
  const image = event.seo.og_image ?? event.cover;
  return {
    title: event.seo.meta_title ?? event.title,
    description: event.seo.meta_description ?? event.excerpt,
    alternates: { canonical: `/evenements/${event.slug}` },
    ...(image ? { openGraph: { images: [shareImage(image)] } } : {}),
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
  // Cancelled (contract backend F7 §8): « Annulé », no registration, no tariff, no countdown.
  const cancelled = event.status === "cancelled";
  // Registration (§13 step 9): our form (`internal`), the organiser's link (`external`), or none.
  const internal = upcoming && !cancelled && event.registration.mode === "internal";
  const others = all.filter((e) => e.slug !== event.slug).slice(0, 3);
  const structuredData = eventJsonLd(event, site);
  const when = eventWhen(event, ui.date_tbc);
  const place = eventPlace(event);
  const register = internal
    ? "#inscription"
    : upcoming && !cancelled && event.registration.mode === "external"
      ? event.registration.external_url
      : null;
  const status = cancelled ? ui.cancelled_badge : upcoming ? labels.kicker_upcoming : labels.kicker_past;
  const formatLabel = event.format
    ? { in_person: labels.format_in_person, online: labels.format_online, hybrid: labels.format_hybrid }[event.format]
    : (event.category?.name ?? null);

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
        edit={{
          kicker: cancelled
            ? "layout.ui.cancelled_badge"
            : upcoming
              ? "event_detail.labels.kicker_upcoming"
              : "event_detail.labels.kicker_past",
          buttons: [{ label: "event_detail.labels.register_label" }],
        }}
      />

      <StoryBody
        bodyHtml={event.body_html}
        back={{ href: "/evenements", label: labels.back_label, editKey: "event_detail.labels.back_label" }}
        notice={
          cancelled ? (
            <div className="event-cancelled" role="note">
              <Icon name="alert" className="event-cancelled-icon" />
              <div>
                <Editable as="strong" k="layout.ui.cancelled_badge" value={ui.cancelled_badge} />
                <Editable as="p" k="event_detail.labels.cancelled_notice" value={labels.cancelled_notice} />
              </div>
            </div>
          ) : null
        }
        gallery={event.galleries.flatMap((g) => g.items)}
        galleryKicker={ui.gallery_kicker}
        lightboxLabels={{ close: ui.lightbox_close, previous: ui.lightbox_previous, next: ui.lightbox_next }}
        meta={[
          {
            icon: "calendar",
            label: labels.meta_date,
            labelKey: "event_detail.labels.meta_date",
            value: `${when.date}${when.time ? ` · ${when.time}` : ""}`,
            valueKey: event.starts_at ? undefined : "layout.ui.date_tbc",
          },
          ...(place ? [{ icon: "pin" as const, label: labels.meta_place, labelKey: "event_detail.labels.meta_place" as const, value: place }] : []),
          // The format label, or the category for an event without a format (the current events).
          ...(formatLabel
            ? [
                {
                  icon: "spark" as const,
                  label: labels.meta_format,
                  labelKey: "event_detail.labels.meta_format" as const,
                  value: formatLabel,
                  valueKey: event.format ? (`event_detail.labels.format_${event.format}` as const) : undefined,
                },
              ]
            : []),
        ]}
        aside={
          cancelled ? null : (
            <>
              <TicketList tickets={event.ticket_types} labels={labels} ui={ui} payerFees={site.payer_fees} payments={site.layout.payments} />
              {upcoming && event.starts_at ? <Countdown startsAt={event.starts_at} labels={countdownLabels(ui)} /> : null}
            </>
          )
        }
      />

      {internal ? (
        <RegistrationForm
          apiUrl={process.env.WC_PUBLIC_API_URL ?? ""}
          slug={event.slug}
          opensAt={event.registration.opens_at}
          content={sectionContent(template, "registration")}
          labels={labels}
          ui={ui}
          errors={site.layout.errors}
          payerFees={site.payer_fees}
          payments={site.layout.payments}
          legal={site.legal}
          specialties={template.collections.specialties ?? []}
          cohorts={template.collections.cohorts ?? []}
        />
      ) : null}

      {others.length ? (
        <section className="section" aria-labelledby="others-title">
          <div className="container">
            <SectionHeading
              id="others-title"
              kicker={labels.others_kicker}
              title={labels.others_title}
              edit={{ kicker: "event_detail.labels.others_kicker", title: "event_detail.labels.others_title" }}
            />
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
