import { siteConfig } from "@/lib/config";
import { mediaSrc } from "@/lib/media";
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

/**
 * Organization data, built from the settings (annexe B: no table).
 * The alternate names, the area and the topics are not settings yet: kept here as in wave 0.
 */
export function organizationJsonLd(site: SiteData) {
  const { identity, contact } = site;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: identity.site_name,
    alternateName: ["WeConnect", "We Connect"],
    url: siteConfig.url,
    logo: absolute(identity.logo ? mediaSrc(identity.logo) : "/icons/logo.svg"),
    description: identity.description,
    slogan: identity.tagline,
    email: contact.email ?? undefined,
    telephone: contact.phone_e164 ?? undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Abidjan",
      addressCountry: "CI",
    },
    areaServed: {
      "@type": "Country",
      name: "Côte d'Ivoire",
    },
    knowsAbout: [
      "Sécurité numérique",
      "Développement fullstack",
      "Data et intelligence artificielle",
      "Lead tech",
      "Mentorat",
      "Networking",
    ],
  };
}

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
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: place || site.contact.city || "Abidjan",
      address: { "@type": "PostalAddress", addressLocality: "Abidjan", addressCountry: "CI" },
    },
    organizer: { "@type": "Organization", name: site.identity.site_name, url: siteConfig.url },
    ...(event.cover ? { image: absolute(mediaSrc(event.cover)) } : {}),
  };
}
