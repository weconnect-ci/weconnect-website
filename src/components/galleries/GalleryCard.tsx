import Link from "next/link";
import { Editable } from "@/components/edit/Editable";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { fillTemplate } from "@/lib/format";
import type { GallerySummary, PageSections } from "@/lib/types";

export type GalleryCardLabels = Pick<
  PageSections["galleries"]["list"],
  "items_count_label" | "items_count_one" | "event_link_label"
>;

/** « 12 photos » or « 1 photo » (`galleries.list.items_count_label`, `items_count_one`). */
export const photoCount = (count: number, labels: GalleryCardLabels) =>
  count === 1 ? labels.items_count_one : fillTemplate(labels.items_count_label, { n: count });

/**
 * A gallery as its cover photo: the whole card opens the gallery; the linked event, if any, is a
 * separate link below (a link cannot contain another one).
 */
export function GalleryCard({ gallery, labels }: { gallery: GallerySummary; labels: GalleryCardLabels }) {
  return (
    <article className="gallery-card">
      <Link href={`/galeries/${gallery.slug}`} className="gallery-card-link">
        <div className="gallery-card-media">
          {gallery.cover ? (
            <Photo media={gallery.cover} sizes="(min-width: 960px) 33vw, (min-width: 640px) 50vw, 100vw" parallax={0} decorative />
          ) : null}
          <Editable
            className="gallery-card-count"
            k={gallery.items_count === 1 ? "galleries.list.items_count_one" : "galleries.list.items_count_label"}
            value={photoCount(gallery.items_count, labels)}
            before={<Icon name="plus" className="icon-sm" strokeWidth={2.4} />}
          />
        </div>
        <h3>{gallery.title}</h3>
        {gallery.description ? <p>{gallery.description}</p> : null}
      </Link>
      {gallery.event ? (
        <Link href={`/evenements/${gallery.event.slug}`} className="text-link gallery-card-event">
          <Editable k="galleries.list.event_link_label" value={labels.event_link_label} />
          <span className="sr-only"> : {gallery.event.title}</span>
          <Icon name="arrowUpRight" className="text-link-icon" strokeWidth={2.2} />
        </Link>
      ) : null}
    </article>
  );
}
