"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { rank } from "@/lib/format";
import type { Activity, HeadingFields } from "@/lib/types";
import { useStill } from "@/components/edit/EditContext";

/** Card colour by rank (fixed by the design); the home page features 1 to 4 activities. */
const tones = ["blue", "light", "orange", "deep"] as const;

/** Sticky cards that stack and recede as the next one slides over them. */
export function ActivityStack({
  content,
  activities,
  linkLabel,
}: {
  content: HeadingFields;
  /** Featured activities, in display order (at most 4). */
  activities: Activity[];
  /** `layout.ui.activity_link` */
  linkLabel: string;
}) {
  const featured = activities.slice(0, tones.length);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section className="section activity-stack-section" aria-labelledby="activities-title">
      <div className="container">
        <SectionHeading
          id="activities-title"
          kicker={content.kicker}
          title={content.title}
          accents={content.title_accents}
          lead={content.lead}
        />
        <div className="activity-stack" ref={ref}>
          {featured.map((activity, i) => (
            <StackCard
              key={activity.slug}
              index={i}
              total={featured.length}
              progress={scrollYProgress}
              tone={tones[i]}
              activity={activity}
              linkLabel={linkLabel}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function StackCard({
  index,
  total,
  progress,
  tone,
  activity,
  linkLabel,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  tone: (typeof tones)[number];
  activity: Activity;
  linkLabel: string;
}) {
  // Draft mode: cards stay flat and readable (§8.6).
  const still = useStill();
  const reduce = useReducedMotion() || still;
  const target = 1 - (total - index - 1) * 0.05;
  const scale = useTransform(progress, [index / total, 1], [1, target]);
  const dim = useTransform(progress, [index / total, 1], [0, (total - index - 1) * 0.12]);

  return (
    <div className="stack-slot" style={{ top: `calc(var(--nav-h) + ${1 + index * 1.5}rem)` }}>
      <motion.article
        className={`stack-card tone-${tone}`}
        style={reduce ? undefined : { scale }}
      >
        <div className="stack-card-body">
          <span className="stack-card-index">{rank(index)}</span>
          <h3>{activity.title}</h3>
          <p>{activity.description}</p>
          <ul className="chips">
            {activity.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <Link className="text-link" href={`/activites#${activity.slug}`}>
            {linkLabel}
            <Icon name="arrowUpRight" className="text-link-icon" strokeWidth={2.2} />
          </Link>
        </div>
        <div className="stack-card-art">
          {activity.image ? (
            <Photo media={activity.image} sizes="(min-width: 860px) 40vw, 100vw" parallax={30} decorative />
          ) : null}
          <span className="stack-card-badge" aria-hidden="true">
            <Icon name={activity.icon} className="icon-md" />
          </span>
        </div>
        {!reduce ? <motion.div className="stack-card-dim" style={{ opacity: dim }} /> : null}
      </motion.article>
    </div>
  );
}
