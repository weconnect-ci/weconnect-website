import type { Metadata } from "next";
import type { PageSeo } from "@/lib/types";

/**
 * Metadata of a page from its `page_seo` row. Empty fields fall back to the layout defaults.
 * F4: a page `og_image` must be merged with the parent Open Graph (Next replaces the whole object).
 */
export function pageMetadata(seo: PageSeo, canonical: string): Metadata {
  return {
    ...(seo.meta_title ? { title: seo.meta_title } : {}),
    ...(seo.meta_description ? { description: seo.meta_description } : {}),
    alternates: { canonical },
  };
}
