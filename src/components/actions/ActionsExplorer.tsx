"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { ActionCard } from "@/components/actions/ActionCard";
import { easeOut } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import type { AchievementSummary, Category } from "@/lib/types";
import { useStill } from "@/components/edit/EditContext";

export type ActionsExplorerLabels = {
  filter_all_label: string;
  filter_group_label: string;
  next_title: string;
  next_text: string;
  next_link_label: string;
  next_link_href: string;
};

/** Filterable grid of actions with animated re-layout. Filters appear from two categories. */
export function ActionsExplorer({
  achievements,
  categories,
  labels,
  cardCtaLabel,
}: {
  /** Most recent first. */
  achievements: AchievementSummary[];
  /** Categories that have achievements, in their order. */
  categories: Category[];
  labels: ActionsExplorerLabels;
  /** `layout.ui.achievement_card_cta` */
  cardCtaLabel: string;
}) {
  // Draft mode: rendered in its final state (§8.6).
  const still = useStill();
  /** Slug of the selected category, `null` for all. */
  const [filter, setFilter] = useState<string | null>(null);
  const filters = [{ slug: null, name: labels.filter_all_label }, ...categories];
  const visible = filter === null ? achievements : achievements.filter((a) => a.category.slug === filter);

  return (
    <LayoutGroup>
      {categories.length >= 2 ? (
        <div className="filters" role="group" aria-label={labels.filter_group_label}>
          {filters.map((f) => (
            <button
              key={f.slug ?? "all"}
              type="button"
              className={`filter${filter === f.slug ? " is-active" : ""}`}
              aria-pressed={filter === f.slug}
              onClick={() => setFilter(f.slug)}
            >
              {filter === f.slug ? (
                <motion.span layoutId="filter-pill" className="filter-pill" transition={{ duration: 0.4, ease: easeOut }} />
              ) : null}
              <span className="filter-label">{f.name}</span>
            </button>
          ))}
        </div>
      ) : null}

      <motion.div layout className="actions-grid">
        <AnimatePresence mode="popLayout">
          {visible.map((achievement) => (
            <motion.div
              key={achievement.slug}
              layout
              initial={still ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.6, ease: easeOut }}
            >
              <ActionCard achievement={achievement} ctaLabel={cardCtaLabel} />
            </motion.div>
          ))}
          <motion.div
            key="next"
            layout
            initial={still ? false : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easeOut, delay: 0.1 }}
          >
            <Link href={labels.next_link_href} className="action-next">
              <span className="action-next-icon" aria-hidden="true">
                <Icon name="plus" className="icon-lg" strokeWidth={1.6} />
              </span>
              <h3>{labels.next_title}</h3>
              <p>{labels.next_text}</p>
              <span className="text-link">
                {labels.next_link_label}
                <Icon name="arrowUpRight" className="text-link-icon" strokeWidth={2.2} />
              </span>
            </Link>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </LayoutGroup>
  );
}
