"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { useEditItem, useStill } from "@/components/edit/EditContext";
import type { EditKey } from "@/lib/edit/registry.gen";

export const easeOut = [0.22, 1, 0.36, 1] as const;

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  duration?: number;
};

/** Fades and lifts its content once it enters the viewport. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 40,
  x = 0,
  scale = 1,
  duration = 0.9,
}: RevealProps) {
  // Draft mode: rendered in its final state (§8.6).
  const still = useStill();
  return (
    <motion.div
      className={className}
      initial={still ? false : { opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration, ease: easeOut, delay }}
    >
      {children}
    </motion.div>
  );
}

const groupVariants: Variants = {
  hidden: {},
  visible: (stagger: number = 0.1) => ({
    transition: { staggerChildren: stagger, delayChildren: 0.05 },
  }),
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 36 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: easeOut },
  },
};

/** Staggers its <StaggerItem> children into view. */
export function Stagger({
  children,
  className,
  stagger = 0.1,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  as?: "div" | "ul" | "ol";
}) {
  const Tag = motion[as];
  const still = useStill();
  return (
    <Tag
      className={className}
      variants={groupVariants}
      custom={stagger}
      initial={still ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
    >
      {children}
    </Tag>
  );
}

export function StaggerItem({
  children,
  className,
  as = "div",
  editItem,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "article";
  /** `{collection}#{id}` of the element, annotated in edit mode (§8.6). */
  editItem?: EditKey;
}) {
  const Tag = motion[as];
  const attrs = useEditItem(editItem);
  return (
    <Tag className={className} variants={itemVariants} {...attrs}>
      {children}
    </Tag>
  );
}
