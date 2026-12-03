import { MediaImage } from "@/components/ui/MediaImage";
import type { Media, SiteLogos } from "@/lib/types";

/** Official We.Connect colours (from the logo file). */
export const logoColors = {
  sky: "#3D9BE9",
  orange: "#F7931E",
  green: "#3FA866",
  navy: "#0D2347",
};

/** Network "W" mark from the official logo. `tone="light"` lifts it for dark backgrounds. */
export function BrandMark({
  className = "logo-mark",
  tone = "color",
}: {
  className?: string;
  tone?: "color" | "light";
}) {
  const line = tone === "light" ? "#ffffff" : logoColors.sky;
  const top = tone === "light" ? "#7CC1FF" : logoColors.sky;

  return (
    <svg className={className} viewBox="0 0 332 256" fill="none" aria-hidden="true">
      <g stroke={line} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 28 L110 228 L166 125 L223 228 L303 28" />
        <path d="M68 125 L166 28 L264 125" />
      </g>
      <circle cx="28" cy="28" r="26" fill={logoColors.orange} />
      <circle cx="166" cy="28" r="26" fill={top} />
      <circle cx="303" cy="28" r="26" fill={logoColors.orange} />
      <circle cx="110" cy="228" r="26" fill={logoColors.orange} />
      <circle cx="223" cy="228" r="26" fill={logoColors.green} />
    </svg>
  );
}

/** Stacked wordmark from the official logo: WE. / CONNECT */
export function Wordmark({ className = "wordmark" }: { className?: string }) {
  return (
    <span className={className}>
      <span>
        WE<span className="wordmark-dot">.</span>
      </span>
      <span>CONNECT</span>
    </span>
  );
}

/** Mark + stacked wordmark (+ optional tagline), as on the official logo. */
export function Logo({
  tone = "color",
  tagline,
  className = "logo",
  logos,
  priority = false,
}: {
  /** `"light"` on dark backgrounds. */
  tone?: "color" | "light";
  /** `identity.tagline`, shown under the wordmark (footer). */
  tagline?: string;
  className?: string;
  /** Uploaded logos (ADR-22). Without them the SVG logo of the code is drawn. */
  logos?: SiteLogos;
  /** Above the fold (header): load the uploaded image first. */
  priority?: boolean;
}) {
  if (logos?.logo || logos?.logo_on_dark) {
    return <UploadedLogo tone={tone} tagline={tagline} className={className} logos={logos} priority={priority} />;
  }

  return (
    <span className={`${className} logo-${tone}`}>
      <BrandMark tone={tone} className="logo-mark" />
      <span className="logo-text">
        <Wordmark className="logo-wordmark" />
        {tagline ? <span className="logo-tagline">{tagline}</span> : null}
      </span>
    </span>
  );
}

/**
 * Both tones sit in the same grid cell and only the active one is visible: the box keeps the
 * size of the larger one, so switching tone (header on scroll) never moves the layout. Each
 * image carries its intrinsic size, so its box is reserved before it loads. A tone without an
 * uploaded image falls back to the SVG of that tone.
 */
function UploadedLogo({
  tone,
  tagline,
  className,
  logos,
  priority,
}: {
  tone: "color" | "light";
  tagline?: string;
  className: string;
  logos: SiteLogos;
  priority: boolean;
}) {
  return (
    <span className={`${className} logo-${tone} logo-uploaded`}>
      <span className="logo-art-stack">
        <LogoArt media={logos.logo} tone="color" active={tone === "color"} priority={priority} />
        <LogoArt media={logos.logo_on_dark} tone="light" active={tone === "light"} priority={priority} />
      </span>
      {tagline ? (
        <span className="logo-text">
          <span className="logo-tagline">{tagline}</span>
        </span>
      ) : null}
    </span>
  );
}

function LogoArt({
  media,
  tone,
  active,
  priority,
}: {
  media: Media | null;
  tone: "color" | "light";
  active: boolean;
  priority: boolean;
}) {
  const state = active ? "is-active" : "is-idle";
  if (!media) {
    return (
      <span className={`logo-art logo-art-svg ${state}`} aria-hidden={active ? undefined : true}>
        <BrandMark tone={tone} className="logo-mark" />
        <span className="logo-text">
          <Wordmark className="logo-wordmark" />
        </span>
      </span>
    );
  }
  return (
    <MediaImage
      media={media}
      blur={false}
      focal={false}
      className={`logo-art logo-art-image ${state}`}
      alt={active ? media.alt : ""}
      aria-hidden={active ? undefined : true}
      width={media.width}
      height={media.height}
      // Explicit ratio: a resized variant rounds its height, and the natural ratio of the
      // loaded file would otherwise widen the box by a fraction of a pixel.
      style={{ aspectRatio: `${media.width} / ${media.height}` }}
      sizes="16rem"
      priority={priority}
    />
  );
}
