"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useEditable, useStill } from "@/components/edit/EditContext";
import { easeOut } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { ButtonLink } from "@/components/ui/Button";
import { NetworkCanvas } from "@/components/ui/NetworkCanvas";
import { PhotoBackdrop } from "@/components/ui/Photo";
import type { HeroKeys, LinkKeys } from "@/lib/edit/keys";
import type { LinkField, PageHeroContent } from "@/lib/types";

/** Full-bleed blue opener shared by inner pages. */
export function PageHero({
  content,
  scrollCue,
  compact = false,
  edit,
}: {
  /** Kicker, title and accents, lead, background photo (under a brand-blue veil), buttons. An empty kicker or lead is not rendered. */
  content: PageHeroContent;
  /** `layout.ui.scroll_cue` */
  scrollCue: string;
  /** Smaller title, for long detail-page titles. */
  compact?: boolean;
  /** Zones of the hero (`heroKeys("about.hero", n)`), annotated in edit mode. */
  edit?: HeroKeys;
}) {
  const { title, title_accents: accents, buttons } = content;
  const [kicker, kickerAttrs] = useEditable(edit?.kicker, content.kicker);
  const [lead, leadAttrs] = useEditable(edit?.lead, content.lead);
  // The background photo is selected by a click on the hero itself (the veil covers the photo).
  const [image, imageAttrs] = useEditable(edit?.image, content.image);
  const ref = useRef<HTMLElement>(null);
  // Draft mode: final state at once, no scroll-linked motion (§8.6).
  const still = useStill();
  const reduce = useReducedMotion() || still;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const canvasScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  return (
    <section
      className={`page-hero${image ? " has-photo" : ""}${compact ? " is-compact" : ""}`}
      ref={ref}
      {...imageAttrs}
    >
      <motion.div className="page-hero-bg" style={{ scale: reduce ? 1 : canvasScale }}>
        {image ? <PhotoBackdrop media={image} priority /> : null}
      </motion.div>
      {image ? <div className="hero-veil" aria-hidden="true" /> : null}
      <NetworkCanvas
        density={image ? 42000 : 30000}
        className={image ? "network-canvas network-canvas-soft" : "network-canvas"}
      />
      <div className="hero-glow" aria-hidden="true" />

      <motion.div
        className="container page-hero-inner"
        style={reduce ? undefined : { y, opacity }}
      >
        {kicker ? (
          <motion.span
            {...kickerAttrs}
            className="kicker kicker-light"
            initial={still ? false : { opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: easeOut, delay: 0.1 }}
          >
            <span className="kicker-line" aria-hidden="true" />
            {kicker}
          </motion.span>
        ) : null}
        <SplitText
          as="h1"
          text={title}
          trigger="mount"
          delay={0.2}
          accents={accents}
          className="page-hero-title"
          editKey={edit?.title}
          accentsKey={edit?.accents}
        />
        {lead ? (
          <motion.p
            {...leadAttrs}
            className="page-hero-lead"
            initial={still ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: easeOut, delay: 0.7 }}
          >
            {lead}
          </motion.p>
        ) : null}
        {buttons.length ? (
          <motion.div
            className="hero-actions"
            initial={still ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: easeOut, delay: 0.85 }}
          >
            <HeroButtons buttons={buttons} edit={edit?.buttons} />
          </motion.div>
        ) : null}
      </motion.div>

      <ScrollCue label={scrollCue} />
    </section>
  );
}

/** Hero buttons (at most two): the first is the orange call to action, the second a ghost link. */
export function HeroButtons({ buttons, edit }: { buttons: LinkField[]; edit?: LinkKeys[] }) {
  return buttons.slice(0, 2).map((button, i) =>
    i === 0 ? (
      <ButtonLink key={i} href={button.href} edit={edit?.[i]}>
        {button.label}
      </ButtonLink>
    ) : (
      <ButtonLink key={i} href={button.href} variant="ghost" arrow={false} edit={edit?.[i]}>
        {button.label}
      </ButtonLink>
    ),
  );
}

export function ScrollCue({ label: source }: { label: string }) {
  const still = useStill();
  const [label, attrs] = useEditable("layout.ui.scroll_cue", source);
  return (
    <motion.div
      className="scroll-cue"
      aria-hidden="true"
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.4, duration: 1 }}
    >
      <span {...attrs}>{label}</span>
      <span className="scroll-cue-line" />
    </motion.div>
  );
}
