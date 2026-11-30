"use client";

import Image, { type ImageProps } from "next/image";
import { mediaImageProps, mediaPosition } from "@/lib/media";
import type { Media } from "@/lib/types";

type MediaImageProps = Omit<ImageProps, "src" | "alt" | "loader" | "placeholder" | "blurDataURL"> & {
  media: Media;
  /** Defaults to `media.alt`; pass "" for a decorative photo. */
  alt?: string;
  /** Blur preview while loading (`media.placeholder`). */
  blur?: boolean;
  /** Crops around the focal point (`object-position`). */
  focal?: boolean;
};

/**
 * `next/image` for a `Media` (ARCHITECTURE §10.3): variant loader for backend media, blur
 * placeholder, focal point. A client component, because the loader is a function and cannot be
 * passed from a server component.
 */
export function MediaImage({ media, alt, blur = true, focal = true, style, ...props }: MediaImageProps) {
  return (
    <Image
      {...props}
      {...mediaImageProps(media, { blur })}
      alt={alt ?? media.alt}
      style={focal ? { ...style, objectPosition: mediaPosition(media) } : style}
    />
  );
}
