import type { ImageLoader } from "next/image";
import type { Media, MediaVariant } from "@/lib/types";

/**
 * Media helpers for `next/image` (ARCHITECTURE §10.3).
 *
 * - A media served by the backend has WebP variants on WC_MEDIA_ORIGIN (`thumb` 480, `medium`
 *   1080, `large` 1920, never upscaled). Its `loader` picks the smallest variant that covers the
 *   requested width: Next's optimizer is not used for it (no CPU, no `sharp` in the container).
 * - A media whose URLs are not absolute (none since the switch to the API) keeps Next's default
 *   optimizer.
 * - The focal point becomes `object-position`; `placeholder="blur"` uses `media.placeholder`.
 * - A low-resolution media (`is_low_res`) is never shown full screen: see `fullscreenImageProps`.
 */

/** A media whose variants are absolute URLs comes from the backend (WC_MEDIA_ORIGIN). */
export function isRemoteMedia(media: Media) {
  return /^https?:\/\//.test(media.variants.large.url);
}

/** Variants from the narrowest to the widest. */
function sortedVariants(media: Media): MediaVariant[] {
  return Object.values(media.variants).sort((a, b) => a.width - b.width);
}

/** Smallest variant at least `width` pixels wide, or the widest one. */
export function pickVariant(media: Media, width: number): MediaVariant {
  const variants = sortedVariants(media);
  return variants.find((variant) => variant.width >= width) ?? variants[variants.length - 1];
}

/**
 * `next/image` loader for a backend media, or `undefined` for a bundled one (default optimizer).
 * Functions cannot cross the server/client boundary: use it from a client component, as
 * `MediaImage` does.
 */
export function mediaLoader(media: Media): ImageLoader | undefined {
  if (!isRemoteMedia(media)) return undefined;
  return ({ width }) => pickVariant(media, width).url;
}

/** Source given to `next/image`: the widest variant (the loader then builds the `srcset`). */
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

/** Everything `next/image` needs for a media, except `alt`, sizing and styling. */
export function mediaImageProps(media: Media, { blur = true }: { blur?: boolean } = {}) {
  return {
    src: mediaSrc(media),
    loader: mediaLoader(media),
    ...(blur ? mediaPlaceholder(media) : { placeholder: "empty" as const }),
  };
}

/** Absolute URL of a variant wide enough for `width` (JSON-LD). */
export function mediaUrl(media: Media, width = 1200) {
  return isRemoteMedia(media) ? pickVariant(media, width).url : mediaSrc(media);
}

/**
 * Image for `og:image` and `twitter:image` (C7): the JPEG `share` variant, which every social
 * network reads, or the widest WebP variant while `share` is not produced yet.
 */
export function shareImage(media: Media) {
  if (media.share) {
    return { url: media.share.url, width: media.share.width, height: media.share.height, alt: media.alt };
  }
  const { url, width } = media.variants.large;
  return { url, width, height: Math.round((width * media.height) / media.width), alt: media.alt };
}

/**
 * Whether a media may fill the screen (lightbox, full-bleed backdrop). A low-resolution photo
 * (narrower than 1,080 px) would be blurry when stretched: it is never shown full screen.
 * Backdrop fields of the registry already refuse such photos (§10.3).
 */
export function canFillScreen(media: Media) {
  return !media.is_low_res;
}

/**
 * Props for a full-screen view (lightbox). A regular photo fills the frame (`object-fit:
 * contain`); a low-resolution one keeps its natural size at most, centred in the frame.
 */
export function fullscreenImageProps(media: Media) {
  if (canFillScreen(media)) {
    return {
      fill: true as const,
      sizes: "100vw",
      style: { objectFit: "contain" as const },
    };
  }
  return {
    width: media.width,
    height: media.height,
    sizes: `${media.width}px`,
    style: {
      position: "absolute" as const,
      inset: 0,
      margin: "auto",
      width: "auto",
      height: "auto",
      maxWidth: `min(100%, ${media.width}px)`,
      maxHeight: `min(100%, ${media.height}px)`,
    },
  };
}
