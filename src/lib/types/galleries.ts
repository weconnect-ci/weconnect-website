import type { Media } from "./media";

/** `GET /galleries` and `GET /galleries/{slug}` (ARCHITECTURE §6.3). */
export type GalleryItem = {
  media: Media;
  caption: string | null;
};

export type GallerySummary = {
  slug: string;
  title: string;
  description: string | null;
  cover: Media | null;
  taken_on: string | null;
  items_count: number;
  event: { slug: string; title: string } | null;
};

export type GalleryDetail = GallerySummary & {
  items: GalleryItem[];
};
