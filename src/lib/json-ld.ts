import { siteConfig } from "@/lib/config";
import { mediaSrc, shareImage } from "@/lib/media";
import type { EventDetail, SiteData } from "@/lib/types";

const absolute = (url: string) => (/^https?:\/\//.test(url) ? url : `${siteConfig.url}${url}`);

/**
 * The only way to print JSON-LD (ARCHITECTURE §21, point 10). `<` is escaped so that a text
 * coming from the admin can never close the script element.
 */
export function jsonLd(data: object) {
  return {
    type: "application/ld+json",
    dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") },
  } as const;
}

/** Organization data, built from the settings `identity`, `contact` and `seo` (annexe B: no table). */
export function organizationJsonLd(site: SiteData) {
  const { identity, contact, seo } = site;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: identity.site_name,
    alternateName: seo.organization_alternate_names.length ? seo.organization_alternate_names : undefined,
    url: siteConfig.url,
    logo: absolute(identity.logo ? mediaSrc(identity.logo) : "/icons/logo.svg"),
    description: identity.description,
    slogan: identity.tagline,
    email: contact.email ?? undefined,
    telephone: contact.phone_e164 ?? undefined,
    address:
      contact.address_locality || contact.address_country
        ? {
            "@type": "PostalAddress",
            addressLocality: contact.address_locality ?? undefined,
            addressCountry: contact.address_country ?? undefined,
          }
        : undefined,
    areaServed: contact.area_served ? { "@type": "Country", name: contact.area_served } : undefined,
    knowsAbout: seo.organization_knows_about.length ? seo.organization_knows_about : undefined,
  };
}

const attendanceMode = { in_person: "Offline", online: "Online", hybrid: "Mixed" } as const;

/** Event data, only for a dated event. */
export function eventJsonLd(event: EventDetail, site: SiteData) {
  if (!event.starts_at) return null;
  const place = [event.venue_name, event.city].filter(Boolean).join(", ");
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.excerpt,
    startDate: event.starts_at,
    ...(event.ends_at ? { endDate: event.ends_at } : {}),
    eventAttendanceMode: `https://schema.org/${attendanceMode[event.format ?? "in_person"]}EventAttendanceMode`,
    location: {
      "@type": "Place",
      name: place || site.contact.city || site.identity.site_name,
      address: {
        "@type": "PostalAddress",
        addressLocality: event.city ?? site.contact.address_locality ?? undefined,
        addressCountry: site.contact.address_country ?? undefined,
      },
    },
    organizer: { "@type": "Organization", name: site.identity.site_name, url: siteConfig.url },
    ...(event.cover ? { image: shareImage(event.cover).url } : {}),
  };
}
