"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useEditable, useStill } from "@/components/edit/EditContext";
import { easeOut } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { logoColors } from "@/components/ui/BrandMark";
import { NetworkCanvas } from "@/components/ui/NetworkCanvas";
import { HeroButtons, ScrollCue } from "@/components/ui/PageHero";
import { PhotoBackdrop } from "@/components/ui/Photo";
import type { PageSections } from "@/lib/types";

const letters = Array.from("WE.CONNECT");
const drawEase = [0.65, 0, 0.35, 1] as const;

/** The official network "W", drawn stroke by stroke, nodes popping in. */
function AnimatedMark() {
  const still = useStill();
  const nodes = [
    { cx: 28, cy: 28, fill: logoColors.orange, d: 0.25 },
    { cx: 166, cy: 28, fill: "#7CC1FF", d: 0.45 },
    { cx: 303, cy: 28, fill: logoColors.orange, d: 0.65 },
    { cx: 110, cy: 228, fill: logoColors.orange, d: 0.85 },
    { cx: 223, cy: 228, fill: logoColors.green, d: 1.05 },
  ];
  return (
    <svg className="hero-mark" viewBox="0 0 332 256" fill="none" aria-hidden="true">
      <g stroke="#fff" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round">
        <motion.path
          d="M28 28 L110 228 L166 125 L223 228 L303 28"
          initial={still ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease: drawEase, delay: 0.2 }}
        />
        <motion.path
          d="M68 125 L166 28 L264 125"
          initial={still ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, ease: drawEase, delay: 0.7 }}
        />
      </g>
      {nodes.map((n) => (
        <motion.circle
          key={`${n.cx}-${n.cy}`}
          cx={n.cx}
          cy={n.cy}
          r="26"
          fill={n.fill}
          style={{ transformOrigin: `${n.cx}px ${n.cy}px` }}
          initial={still ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 14, delay: n.d }}
        />
      ))}
    </svg>
  );
}

export function HomeHero({
  content,
  scrollCue,
}: {
  content: PageSections["home"]["hero"];
  /** `layout.ui.scroll_cue` */
  scrollCue: string;
}) {
  const ref = useRef<HTMLElement>(null);
  // Draft mode: final state at once, no scroll-linked motion (§8.6).
  const still = useStill();
  const reduce = useReducedMotion() || still;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // The background photo is selected by a click on the hero itself (§8.6).
  const [image, imageAttrs] = useEditable("home.hero.image", content.image);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const fade = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.2]);

  return (
    <section className="hero" ref={ref} aria-labelledby="hero-title" {...imageAttrs}>
      <motion.div
        className="hero-media"
        initial={reduce ? false : { scale: 1.18, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2, ease: easeOut }}
      >
        <motion.div className="hero-media-inner" style={{ scale: reduce ? 1.05 : bgScale }}>
          <PhotoBackdrop media={image} priority />
        </motion.div>
      </motion.div>
      <div className="hero-veil" aria-hidden="true" />
      <NetworkCanvas density={42000} className="network-canvas network-canvas-soft" />

      <motion.div
        className="container hero-inner"
        style={reduce ? undefined : { y: contentY, opacity: fade }}
      >
        <div className="hero-brand">
          <AnimatedMark />
          <div className="hero-wordmark" aria-hidden="true">
            {letters.map((char, i) => (
              <span className="split-mask" key={i}>
                <motion.span
                  className={`split-inner${char === "." ? " wordmark-dot" : ""}`}
                  initial={still ? false : { y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.1, ease: easeOut, delay: 0.4 + i * 0.05 }}
                >
                  {char}
                </motion.span>
              </span>
            ))}
          </div>
        </div>

        <SplitText
          as="h1"
          id="hero-title"
          text={content.title}
          trigger="mount"
          delay={0.9}
          accents={content.title_accents}
          className="hero-title"
          editKey="home.hero.title"
          accentsKey="home.hero.title_accents"
        />

        <motion.div
          className="hero-actions"
          initial={still ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: easeOut, delay: 1.4 }}
        >
          <HeroButtons
            buttons={content.buttons}
            edit={content.buttons.map((_, i) => ({
              label: `home.hero.buttons.${i}.label` as const,
              href: `home.hero.buttons.${i}.href` as const,
            }))}
          />
        </motion.div>
      </motion.div>

      <ScrollCue label={scrollCue} />
    </section>
  );
}
