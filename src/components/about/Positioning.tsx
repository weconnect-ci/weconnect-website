"use client";

import { motion } from "motion/react";
import { easeOut } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import type { PageSections } from "@/lib/types";
import { useStill } from "@/components/edit/EditContext";

/** "Wecode forme, We.Connect relie" — two cards joined by an animated link. */
export function Positioning({ content }: { content: PageSections["about"]["positioning"] }) {
  // Draft mode: rendered in its final state (§8.6).
  const still = useStill();
  return (
    <section className="section section-fog" aria-labelledby="positioning-title">
      <div className="container">
        <SectionHeading
          id="positioning-title"
          kicker={content.kicker}
          title={content.title}
          accents={content.title_accents}
          lead={content.lead}
        />

        <div className="positioning">
          <motion.div
            className="positioning-card"
            initial={still ? false : { opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.9, ease: easeOut }}
          >
            <Icon name="graduate" className="icon-lg" draw />
            <span className="positioning-tag">{content.left_tag}</span>
            <h3>{content.left_title}</h3>
            <p>{content.left_text}</p>
          </motion.div>

          <div className="positioning-link" aria-hidden="true">
            <motion.span
              initial={still ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 1.1, ease: easeOut, delay: 0.4 }}
            />
            <motion.i
              initial={still ? false : { scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ type: "spring", stiffness: 260, damping: 14, delay: 1.2 }}
            />
          </div>

          <motion.div
            className="positioning-card is-brand"
            initial={still ? false : { opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.9, ease: easeOut, delay: 0.15 }}
          >
            <BrandMark tone="light" className="positioning-mark" />
            <span className="positioning-tag">{content.right_tag}</span>
            <h3>{content.right_title}</h3>
            <p>{content.right_text}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
