"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useEditItem } from "@/components/edit/EditContext";
import { Editable } from "@/components/edit/Editable";
import { EditableLink } from "@/components/edit/EditableLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { headingKeys } from "@/lib/edit/keys";
import { rank } from "@/lib/format";
import type { HeadingFields, Specialty } from "@/lib/types";
import { useStill } from "@/components/edit/EditContext";

/**
 * Pinned section: vertical scroll drives a horizontal track of branch panels, whatever their
 * number (the scroll distance is measured from the track).
 * Falls back to a vertical stack on small screens and with reduced motion.
 */
export function BranchesScroller({
  content,
  specialties,
  hint,
  linkLabel,
}: {
  content: HeadingFields;
  specialties: Specialty[];
  /** `layout.ui.hscroll_hint` */
  hint: string;
  /** `layout.ui.specialty_link` */
  linkLabel: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [pinned, setPinned] = useState(false);
  // Draft mode: the vertical version, so that every panel is visible and clickable (§8.6).
  const still = useStill();

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 960px) and (prefers-reduced-motion: no-preference)");
    const measure = () => {
      const track = trackRef.current;
      setPinned(mq.matches && !still);
      if (track) setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
    };
  }, [still]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, (p) => -p * distance);
  const bar = useTransform(scrollYProgress, [0, 1], [0.04, 1]);

  return (
    <section
      ref={sectionRef}
      className={`hscroll section-fog${pinned ? " is-pinned" : ""}`}
      style={pinned ? { height: `calc(${distance}px + 100vh)` } : undefined}
      aria-labelledby="branches-title"
    >
      <div className="hscroll-sticky">
        <motion.div ref={trackRef} className="hscroll-track" style={pinned ? { x } : undefined}>
          <div className="hscroll-intro">
            <SectionHeading
              id="branches-title"
              kicker={content.kicker}
              title={content.title}
              accents={content.title_accents}
              lead={content.lead}
              edit={headingKeys("home.specialties")}
            />
            <Editable
              as="p"
              className="hscroll-hint"
              aria-hidden="true"
              k="layout.ui.hscroll_hint"
              value={hint}
              before={
                <>
                  <Icon name="arrow" className="icon" />{" "}
                </>
              }
            />
          </div>

          {specialties.map((branch, i) => (
            <BranchPanel key={branch.slug} branch={branch} index={i} linkLabel={linkLabel} />
          ))}
        </motion.div>

        {pinned ? (
          <div className="hscroll-progress" aria-hidden="true">
            <motion.span style={{ scaleX: bar }} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** One panel of the track: a `specialties` item and its zones (§8.6). */
function BranchPanel({ branch, index, linkLabel }: { branch: Specialty; index: number; linkLabel: string }) {
  const item = `specialties#${branch.id}` as const;
  const attrs = useEditItem(item);
  return (
    <article className="branch-panel" {...attrs}>
      <div className="branch-panel-media">
        {branch.image ? (
          <Photo
            media={branch.image}
            sizes="(min-width: 960px) 30rem, 100vw"
            parallax={0}
            decorative
            edit={`${item}.image`}
          />
        ) : null}
        <span className="branch-panel-index" aria-hidden="true">
          {rank(index)}
        </span>
        <span className="branch-panel-icon">
          <Icon name={branch.icon} className="icon-md" edit={`${item}.icon`} />
        </span>
      </div>
      <div className="branch-panel-body">
        <Editable as="h3" k={`${item}.title`} value={branch.title} />
        <Editable as="p" k={`${item}.description`} value={branch.description} />
        <ul className="chips">
          {branch.keywords.map((e, k) => (
            <Editable as="li" key={e} k={`${item}.keywords.${k}`} value={e} />
          ))}
        </ul>
        <EditableLink
          className="text-link"
          href={`/communaute#${branch.slug}`}
          label={linkLabel}
          labelKey="layout.ui.specialty_link"
        >
          <Icon name="arrowUpRight" className="text-link-icon" strokeWidth={2.2} />
        </EditableLink>
      </div>
    </article>
  );
}
