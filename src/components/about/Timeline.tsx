"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { easeOut } from "@/components/motion/Reveal";
import { rank } from "@/lib/format";
import type { StoryStep } from "@/lib/types";
import { useStill } from "@/components/edit/EditContext";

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
        <motion.li
          key={item.id}
          className={`timeline-item${i % 2 ? " is-right" : ""}`}
          initial={still ? false : { opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -20% 0px" }}
          transition={{ duration: 1, ease: easeOut }}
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
            <span className="timeline-step">{rank(i)}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
