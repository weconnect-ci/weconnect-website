import type { ReactNode } from "react";
import { Editable } from "@/components/edit/Editable";
import { Reveal } from "@/components/motion/Reveal";
import type { EditKey } from "@/lib/edit/registry.gen";
import { Icon } from "@/components/ui/Icon";

export function EmptyState({
  title,
  text,
  icon = "calendar",
  children,
  edit,
}: {
  title: string;
  text: string;
  icon?: "calendar" | "spark";
  children?: ReactNode;
  /** Zones of the title and the text, in edit mode. */
  edit?: { title?: EditKey; text?: EditKey };
}) {
  return (
    <Reveal className="empty-state">
      <span className="empty-state-pulse" aria-hidden="true">
        <Icon name={icon} className="icon-lg" />
      </span>
      <div>
        <Editable as="h3" k={edit?.title} value={title} />
        <Editable as="p" k={edit?.text} value={text} />
      </div>
      {children}
    </Reveal>
  );
}
