"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, type ReactNode } from "react";
import { easeOut } from "@/components/motion/Reveal";
import { MediaImage } from "@/components/ui/MediaImage";
import type { Media } from "@/lib/types";
import { useEditable, useEditValue, useStill } from "@/components/edit/EditContext";
import type { EditKey } from "@/lib/edit/registry.gen";

/**
 * Framed photo: reveals with a clip-path wipe when it enters the viewport and
 * drifts inside its frame while scrolling (parallax).
 */
export function Photo({
  media: source,
  className,
  sizes = "(min-width: 960px) 50vw, 100vw",
  priority = false,
  parallax = 40,
  reveal = true,
  decorative = false,
  edit,
}: {
  media: Media;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Vertical drift in px; 0 disables it (and its scroll listener). */
  parallax?: number;
  reveal?: boolean;
  /** Empty alt when the photo is purely decorative. */
  decorative?: boolean;
  /** Image zone of the frame (`data-edit`), replaced live in edit mode. */
  edit?: EditKey;
}) {
  const [media, attrs] = useEditable(edit, source);
  const reduce = useReducedMotion();
  const still = useStill();
  // An image removed live by the admin leaves an empty frame.
  const image = !media ? null : (
    <MediaImage
      media={media}
      alt={decorative ? "" : media.alt}
      fill
      sizes={sizes}
      priority={priority}
      style={{ objectFit: "cover" }}
    />
  );

  return (
    <motion.div
      className={`photo ${className ?? ""}`.trim()}
      initial={reveal && !reduce && !still ? { clipPath: "inset(100% 0% 0% 0%)" } : false}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.2, ease: easeOut }}
      {...attrs}
    >
      {parallax && !reduce && !still ? (
        <ParallaxLayer distance={parallax}>{image}</ParallaxLayer>
      ) : (
        <div className="photo-inner" style={{ inset: 0 }}>
          {image}
        </div>
      )}
    </motion.div>
  );
}

function ParallaxLayer({ distance, children }: { distance: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);
  // The ref sits on a static frame: measuring the moving layer itself would feed back.
  return (
    <div ref={ref} className="photo-frame">
      <motion.div className="photo-inner" style={{ y, inset: `${-distance}px 0` }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Full-bleed background photo for heroes and banners (behind a brand overlay). */
export function PhotoBackdrop({
  media: source,
  priority = false,
  className,
  edit,
}: {
  media: Media;
  priority?: boolean;
  className?: string;
  /** Live value of the image zone; its `data-edit` sits on the section, which receives the clicks. */
  edit?: EditKey;
}) {
  const media = useEditValue(edit, source);
  if (!media) return null;
  return (
    <div className={`photo-backdrop ${className ?? ""}`.trim()} aria-hidden="true">
      <MediaImage media={media} alt="" fill sizes="100vw" priority={priority} style={{ objectFit: "cover" }} />
    </div>
  );
}
