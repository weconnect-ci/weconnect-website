"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { easeOut } from "@/components/motion/Reveal";
import { rank } from "@/lib/format";
import type { StoryStep } from "@/lib/types";
import { useEditItem, useStill } from "@/components/edit/EditContext";
import { Editable } from "@/components/edit/Editable";

/** Vertical story whose spine fills as the reader scrolls. Step numbers follow the order. */
export function Timeline({ steps }: { steps: StoryStep[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  // Draft mode: rendered in its final state (§8.6).
  const still = useStill();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.6"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol className="timeline" ref={ref}>
      <span className="timeline-spine" aria-hidden="true">
        <motion.span style={{ scaleY: reduce || still ? 1 : fill }} />
      </span>
      {steps.map((item, i) => (
        <TimelineItem key={item.id} item={item} index={i} still={still} />
      ))}
    </ol>
  );
}

/** One step: a `story_steps` item and its zones (§8.6). */
function TimelineItem({ item, index, still }: { item: StoryStep; index: number; still: boolean }) {
  const key = `story_steps#${item.id}` as const;
  const attrs = useEditItem(key);
  return (
    <motion.li
      className={`timeline-item${index % 2 ? " is-right" : ""}`}
      initial={still ? false : { opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -20% 0px" }}
      transition={{ duration: 1, ease: easeOut }}
      {...attrs}
    >
      <motion.span
        className="timeline-node"
        aria-hidden="true"
        initial={still ? false : { scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "0px 0px -20% 0px" }}
        transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.2 }}
      />
      <div className="timeline-card">
        <span className="timeline-step">{rank(index)}</span>
        <Editable as="h3" k={`${key}.title`} value={item.title} />
        <Editable as="p" k={`${key}.text`} value={item.text} />
      </div>
    </motion.li>
  );
}
