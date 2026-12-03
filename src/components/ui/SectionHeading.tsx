import { Editable } from "@/components/edit/Editable";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import type { HeadingKeys } from "@/lib/edit/keys";

export function SectionHeading({
  kicker,
  title,
  lead,
  id,
  accents,
  tone = "dark",
  className,
  edit,
}: {
  kicker: string;
  title: string;
  lead?: string;
  id?: string;
  accents?: string[];
  /** "light" for text on blue backgrounds. */
  tone?: "dark" | "light";
  className?: string;
  /** Zones of the heading (`headingKeys("about.story")`), annotated in edit mode. */
  edit?: HeadingKeys;
}) {
  return (
    <div className={`section-head ${className ?? ""}`.trim()}>
      <Reveal y={16}>
        <Editable
          k={edit?.kicker}
          value={kicker}
          className={`kicker${tone === "light" ? " kicker-light" : ""}`}
          before={<span className="kicker-line" aria-hidden="true" />}
        />
      </Reveal>
      <SplitText
        as="h2"
        id={id}
        text={title}
        accents={accents}
        className="section-title"
        editKey={edit?.title}
        accentsKey={edit?.accents}
      />
      {lead ? (
        <Reveal delay={0.25}>
          <Editable as="p" k={edit?.lead} value={lead} className="section-lead" />
        </Reveal>
      ) : null}
    </div>
  );
}
