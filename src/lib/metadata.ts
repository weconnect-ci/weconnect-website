import type { Metadata } from "next";
import { siteConfig } from "@/lib/config";
import { shareImage } from "@/lib/media";
import type { PageSeo, SiteData } from "@/lib/types";

/**
 * Metadata of a page from its `page_seo` row. Empty fields fall back to the layout defaults.
 * A page image replaces the whole Open Graph object of the layout (Next does not merge it): the
 * other Open Graph fields are then repeated from the settings.
 */
export function pageMetadata(seo: PageSeo, canonical: string, site?: SiteData): Metadata {
  const image = seo.og_image ? shareImage(seo.og_image) : null;
  return {
    ...(seo.meta_title ? { title: seo.meta_title } : {}),
    ...(seo.meta_description ? { description: seo.meta_description } : {}),
    alternates: { canonical },
    ...(image && site
      ? {
          openGraph: {
            type: "website",
            locale: siteConfig.locale,
            url: `${siteConfig.url}${canonical === "/" ? "" : canonical}`,
            siteName: site.identity.site_name,
            title: seo.meta_title ?? site.seo.og_title,
            description: seo.meta_description ?? site.seo.og_description,
            images: [image],
          },
          twitter: {
            card: "summary_large_image",
            title: seo.meta_title ?? site.seo.og_title,
            description: seo.meta_description ?? site.seo.twitter_description,
            images: [image.url],
          },
        }
      : {}),
  };
}
