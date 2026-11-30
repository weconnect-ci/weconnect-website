import type { Media } from "@/lib/types";

/**
 * Turns a `Media` into what `next/image` needs.
 * Wave 1: the variants point to the bundled photos and Next's optimizer resizes them.
 * F4 adds the `loader` of ARCHITECTURE §10.3 here (smallest variant covering the request).
 */
export function mediaSrc(media: Media) {
  return media.variants.large.url;
}

/** Focal point as a CSS `object-position`. */
export function mediaPosition(media: Media) {
  return `${media.focal.x}% ${media.focal.y}%`;
}

/** Blur placeholder props, only when the API provides a preview. */
export function mediaPlaceholder(media: Media) {
  return media.placeholder
    ? { placeholder: "blur" as const, blurDataURL: media.placeholder }
    : { placeholder: "empty" as const };
}
