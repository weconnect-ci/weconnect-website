"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Badge = { key: string; top: number; left: number };

/** The element of a draft-only key: the item itself, or the first zone of a section. */
function elementOf(key: string) {
  const escaped = CSS.escape(key);
  return key.includes("#")
    ? document.querySelector(`[data-edit-item="${escaped}"]`)
    : document.querySelector(`[data-edit^="${escaped}."]`);
}

/**
 * « Brouillon » badges (§8.6) on the sections and items hidden online but shown in the open
 * changeset (`meta.preview.draft_only`). The badges are drawn over the page, in a layer of their
 * own: the marked elements are neither moved nor restyled, apart from an outline.
 */
export function DraftMarks({ keys }: { keys: readonly string[] }) {
  const [badges, setBadges] = useState<Badge[]>([]);
  const joined = keys.join("|");

  useEffect(() => {
    const list = joined === "" ? [] : joined.split("|");
    const place = () =>
      setBadges(
        list.flatMap((key) => {
          const element = elementOf(key);
          if (!element) return [];
          element.setAttribute("data-edit-draft", "");
          const rect = element.getBoundingClientRect();
          return [{ key, top: rect.top + window.scrollY, left: rect.left + window.scrollX }];
        }),
      );
    place();
    const observer = new ResizeObserver(place);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      list.forEach((key) => elementOf(key)?.removeAttribute("data-edit-draft"));
    };
  }, [joined]);

  if (badges.length === 0) return null;
  return createPortal(
    <div className="draft-badges" aria-hidden="true">
      {badges.map((badge) => (
        <span key={badge.key} className="draft-badge" style={{ top: badge.top, left: badge.left }}>
          Brouillon
        </span>
      ))}
    </div>,
    document.body,
  );
}
