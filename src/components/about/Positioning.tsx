"use client";

import { motion } from "motion/react";
import { easeOut } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import type { PageSections } from "@/lib/types";
import { useStill } from "@/components/edit/EditContext";
import { Editable } from "@/components/edit/Editable";
import { headingKeys } from "@/lib/edit/keys";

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
          edit={headingKeys("about.positioning")}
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
            <Editable className="positioning-tag" k="about.positioning.left_tag" value={content.left_tag} />
            <Editable as="h3" k="about.positioning.left_title" value={content.left_title} />
            <Editable as="p" k="about.positioning.left_text" value={content.left_text} />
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
            <Editable className="positioning-tag" k="about.positioning.right_tag" value={content.right_tag} />
            <Editable as="h3" k="about.positioning.right_title" value={content.right_title} />
            <Editable as="p" k="about.positioning.right_text" value={content.right_text} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
