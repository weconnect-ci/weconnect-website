"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { MediaImage } from "@/components/ui/MediaImage";
import { Photo } from "@/components/ui/Photo";
import { rank } from "@/lib/format";
import type { Activity } from "@/lib/types";
import { useEditable, useEditItem } from "@/components/edit/EditContext";
import { Editable } from "@/components/edit/Editable";

/**
 * Scrollytelling: a sticky visual follows the activity crossing the middle of the screen.
 * All the slides (one per activity, any number) are mounted once and cross-faded with CSS
 * (no image decoding mid-scroll), and the active step is derived from a single scroll progress value.
 */
export function ActivityScrolly({ activities }: { activities: Activity[] }) {
  const stepsRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: stepsRef,
    offset: ["start center", "end center"],
  });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(activities.length - 1, Math.max(0, Math.floor(p * activities.length)));
    setActive((prev) => (prev === next ? prev : next));
  });

  return (
    <div className="scrolly">
      <div className="scrolly-visual" aria-hidden="true">
        <div className="scrolly-visual-inner">
          {activities.map((a, i) => (
            <ScrollySlide key={a.slug} activity={a} active={i === active} />
          ))}
          <div className="scrolly-counter">
            <span>{rank(active)}</span> / {rank(activities.length - 1)}
          </div>
          <div className="scrolly-dots">
            {activities.map((a, i) => (
              <span key={a.slug} className={i === active ? "is-active" : undefined} />
            ))}
          </div>
        </div>
      </div>

      <div className="scrolly-steps" ref={stepsRef}>
        {activities.map((activity, i) => (
          <ScrollyStep key={activity.slug} activity={activity} index={i} active={i === active} />
        ))}
      </div>
    </div>
  );
}

/** A slide of the sticky visual: the image, icon and short title of an activity (§8.6). */
function ScrollySlide({ activity, active }: { activity: Activity; active: boolean }) {
  const item = `activities#${activity.id}` as const;
  const [image, attrs] = useEditable(`${item}.image`, activity.image);
  return (
    <div className={`scrolly-slide${active ? " is-active" : ""}`} {...attrs}>
      {image ? (
        <MediaImage media={image} alt="" fill sizes="(min-width: 960px) 45vw, 1px" style={{ objectFit: "cover" }} />
      ) : null}
      <span className="scrolly-shade" />
      <span className="scrolly-caption">
        <Icon name={activity.icon} className="icon-lg" edit={`${item}.icon`} />
        <Editable className="scrolly-label" k={`${item}.short_title`} value={activity.short_title} />
      </span>
    </div>
  );
}

/** A step of the story: an `activities` item and its zones (§8.6). */
function ScrollyStep({ activity, index, active }: { activity: Activity; index: number; active: boolean }) {
  const item = `activities#${activity.id}` as const;
  const attrs = useEditItem(item);
  return (
    <article id={activity.slug} className={`scrolly-step${active ? " is-active" : ""}`} {...attrs}>
      <div className="scrolly-step-media">
        {activity.image ? <Photo media={activity.image} sizes="100vw" parallax={0} decorative edit={`${item}.image`} /> : null}
        <span className="scrolly-step-icon">
          <Icon name={activity.icon} className="icon-md" edit={`${item}.icon`} />
        </span>
      </div>
      <span className="scrolly-step-index">{rank(index)}</span>
      <Editable as="h3" k={`${item}.title`} value={activity.title} />
      <Editable as="p" k={`${item}.description`} value={activity.description} />
      <ul className="chips chips-outline">
        {activity.points.map((p, k) => (
          <Editable as="li" key={p} k={`${item}.points.${k}`} value={p} />
        ))}
      </ul>
    </article>
  );
}
