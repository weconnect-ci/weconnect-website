"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { useEditItem, useStill } from "@/components/edit/EditContext";
import { Editable } from "@/components/edit/Editable";
import { easeOut } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import type { Faq as FaqItem } from "@/lib/types";

export function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();
  // Draft mode: every answer is shown, so that every zone can be selected (§8.6).
  const still = useStill();

  return (
    <ul className="faq">
      {items.map((item, i) => {
        const isOpen = still || open === i;
        const panelId = `${baseId}-panel-${i}`;
        return (
          <FaqEntry key={item.id} id={item.id} className={`faq-item${isOpen ? " is-open" : ""}`}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <Editable k={`faqs#${item.id}.question`} value={item.question} />
                <span className="faq-toggle" aria-hidden="true">
                  <Icon name="plus" className="icon-sm" strokeWidth={2.4} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={panelId}
                  className="faq-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: easeOut }}
                >
                  <Editable as="p" k={`faqs#${item.id}.answer`} value={item.answer} />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </FaqEntry>
        );
      })}
    </ul>
  );
}

/** A question: a `faqs` item (§8.6). */
function FaqEntry({ id, className, children }: { id: number; className: string; children: ReactNode }) {
  const attrs = useEditItem(`faqs#${id}`);
  return (
    <li className={className} {...attrs}>
      {children}
    </li>
  );
}
