"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { easeOut } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { rank } from "@/lib/format";
import type { Specialty } from "@/lib/types";
import { useEditItem, useStill } from "@/components/edit/EditContext";
import { Editable } from "@/components/edit/Editable";

/** Drawing area of the SVG (viewBox). */
const stage = { width: 600, height: 420 };
const center = { x: 300, y: 210 };
const columns = { left: 90, right: 510 };
const rows = { top: 70, bottom: 350 };

type Point = { x: number; y: number };

/**
 * Node positions for 2 to 6 expertises, read in order: two columns (left, right), rows spread
 * between the top and the bottom of the stage, a lone last node centred below.
 * 2 → left/right of the core; 3 → triangle; 4 → the four corners; 5 → corners, sides and
 * bottom centre; 6 → two columns of three.
 */
export function constellationLayout(count: number): Point[] {
  const rowCount = Math.ceil(count / 2);
  const rowY = (row: number) =>
    rowCount === 1 ? center.y : rows.top + (row * (rows.bottom - rows.top)) / (rowCount - 1);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / 2);
    const alone = i === count - 1 && count % 2 === 1;
    const x = alone && count > 1 ? center.x : i % 2 === 0 ? columns.left : columns.right;
    return { x, y: rowY(row) };
  });
}

/** Every pair of nodes: same row first, then same column, then the diagonals. */
export function constellationEdges(points: Point[]): Array<[number, number]> {
  const pairs: Array<[number, number]> = [];
  points.forEach((_, a) => {
    for (let b = a + 1; b < points.length; b++) pairs.push([a, b]);
  });
  const kind = ([a, b]: [number, number]) =>
    points[a].y === points[b].y ? 0 : points[a].x === points[b].x ? 1 : 2;
  return pairs.map((pair, order) => ({ pair, order })).sort((p, q) => kind(p.pair) - kind(q.pair) || p.order - q.order).map((p) => p.pair);
}

/** Interactive graph: the expertises, equal, all linked through We.Connect. */
export function BranchConstellation({
  specialties,
  idleTitle,
  idleText,
}: {
  /** 2 to 6 expertises; extra ones are not drawn. */
  specialties: Specialty[];
  idleTitle: string;
  idleText: string;
}) {
  // Draft mode: rendered in its final state (§8.6).
  const still = useStill();
  const nodes = specialties.slice(0, 6);
  const positions = constellationLayout(nodes.length);
  const pairs = constellationEdges(positions);
  const [active, setActive] = useState<number | null>(null);
  const current = active === null ? null : nodes[active];

  const isLit = (a: number, b?: number) =>
    active === null ? false : a === active || b === active;

  return (
    <div className="constellation">
      <div className="constellation-stage">
        <svg viewBox={`0 0 ${stage.width} ${stage.height}`} fill="none" aria-hidden="true">
          {pairs.map(([a, b]) => (
            <motion.line
              key={`${a}-${b}`}
              x1={positions[a].x}
              y1={positions[a].y}
              x2={positions[b].x}
              y2={positions[b].y}
              className={`constellation-edge${isLit(a, b) ? " is-lit" : ""}`}
              initial={still ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: easeOut, delay: 0.3 }}
            />
          ))}
          {positions.map((p, i) => (
            <motion.line
              key={`c-${i}`}
              x1={center.x}
              y1={center.y}
              x2={p.x}
              y2={p.y}
              className={`constellation-spoke${isLit(i) ? " is-lit" : ""}`}
              initial={still ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: easeOut, delay: 0.1 * i }}
            />
          ))}
          <motion.circle
            cx={center.x}
            cy={center.y}
            r="54"
            className="constellation-core"
            initial={still ? false : { scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 200, damping: 14 }}
            style={{ transformOrigin: `${center.x}px ${center.y}px` }}
          />
          <circle cx={center.x} cy={center.y} r="80" className="constellation-pulse" />
          <text x={center.x} y={center.y + 4} textAnchor="middle" className="constellation-core-label">
            WE.CONNECT
          </text>
        </svg>

        {nodes.map((b, i) => (
          <ConstellationNode
            key={b.slug}
            branch={b}
            active={active === i}
            position={{ left: `${(positions[i].x / stage.width) * 100}%`, top: `${(positions[i].y / stage.height) * 100}%` }}
            onActivate={() => setActive(i)}
            onLeave={() => setActive(null)}
          />
        ))}
      </div>

      <div className="constellation-panel" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.slug ?? "all"}
            initial={still ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: easeOut }}
          >
            {current && active !== null ? (
              <>
                <span className="constellation-panel-index">{rank(active)}</span>
                <Editable as="h3" k={`specialties#${current.id}.title`} value={current.title} />
                <Editable as="p" k={`specialties#${current.id}.description`} value={current.description} />
              </>
            ) : (
              <>
                <span className="constellation-panel-index">
                  {rank(0)} — {rank(nodes.length - 1)}
                </span>
                <Editable as="h3" k="community.constellation.idle_title" value={idleTitle} />
                <Editable as="p" k="community.constellation.idle_text" value={idleText} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** A node of the graph: a `specialties` item, with its icon and title zones (§8.6). */
function ConstellationNode({
  branch,
  active,
  position,
  onActivate,
  onLeave,
}: {
  branch: Specialty;
  active: boolean;
  position: { left: string; top: string };
  onActivate: () => void;
  onLeave: () => void;
}) {
  const item = `specialties#${branch.id}` as const;
  const attrs = useEditItem(item);
  return (
    <button
      type="button"
      className={`constellation-node${active ? " is-active" : ""}`}
      style={position}
      onMouseEnter={onActivate}
      onMouseLeave={onLeave}
      onFocus={onActivate}
      onBlur={onLeave}
      onClick={onActivate}
      aria-pressed={active}
      {...attrs}
    >
      <Icon name={branch.icon} className="icon" edit={`${item}.icon`} />
      <Editable as="span" k={`${item}.title`} value={branch.title} />
    </button>
  );
}
