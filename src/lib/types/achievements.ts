import type { Category, ContentSeo } from "./events";
import type { GalleryItem } from "./galleries";
import type { Media } from "./media";

/** `GET /achievements` and `GET /achievements/{slug}` (ARCHITECTURE §6.3): the « Actions » of the site. */
export type AchievementSummary = {
  slug: string;
  title: string;
  category: Category;
  /** Free text shown as is (« Mars 2026 »). */
  period_label: string | null;
  sort_date: string | null;
  excerpt: string;
  cover: Media | null;
};

export type AchievementList = {
  data: AchievementSummary[];
  /** `meta.categories`: only the categories that have achievements, in their order. */
  categories: Category[];
};

export type AchievementDetail = AchievementSummary & {
  /** Sanitised HTML (§11.4). */
  body_html: string;
  highlights: string[];
  gallery: { items: GalleryItem[] } | null;
  link: { url: string; label: string } | null;
  seo: ContentSeo;
};
