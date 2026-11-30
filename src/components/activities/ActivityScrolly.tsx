"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { rank } from "@/lib/format";
import { mediaPlaceholder, mediaPosition, mediaSrc } from "@/lib/media";
import type { Activity } from "@/lib/types";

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
            <div key={a.slug} className={`scrolly-slide${i === active ? " is-active" : ""}`}>
              {a.image ? (
                <Image
                  src={mediaSrc(a.image)}
                  alt=""
                  fill
                  sizes="(min-width: 960px) 45vw, 1px"
                  {...mediaPlaceholder(a.image)}
                  style={{ objectFit: "cover", objectPosition: mediaPosition(a.image) }}
                />
              ) : null}
              <span className="scrolly-shade" />
              <span className="scrolly-caption">
                <Icon name={a.icon} className="icon-lg" />
                <span className="scrolly-label">{a.short_title}</span>
              </span>
            </div>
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
          <article
            key={activity.slug}
            id={activity.slug}
            className={`scrolly-step${i === active ? " is-active" : ""}`}
          >
            <div className="scrolly-step-media">
              {activity.image ? <Photo media={activity.image} sizes="100vw" parallax={0} decorative /> : null}
              <span className="scrolly-step-icon">
                <Icon name={activity.icon} className="icon-md" />
              </span>
            </div>
            <span className="scrolly-step-index">{rank(i)}</span>
            <h3>{activity.title}</h3>
            <p>{activity.description}</p>
            <ul className="chips chips-outline">
              {activity.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
