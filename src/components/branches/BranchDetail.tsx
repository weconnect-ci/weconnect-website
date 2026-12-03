import { Editable, EditableItem } from "@/components/edit/Editable";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import type { Specialty } from "@/lib/types";

/** One section per expertise, alternating sides; anchored on its slug. */
export function BranchDetail({
  branch,
  number,
  kickerPrefix,
  focusTitle,
  flip,
}: {
  branch: Specialty;
  /** Rank shown as « 01 », computed from the order. */
  number: string;
  /** `community.specialties.kicker_prefix` (« Branche ») */
  kickerPrefix: string;
  /** `community.specialties.focus_title` */
  focusTitle: string;
  flip: boolean;
}) {
  const item = `specialties#${branch.id}` as const;
  return (
    <EditableItem
      as="section"
      k={item}
      className={`section branch-detail${flip ? " is-flipped section-fog" : ""}`}
      id={branch.slug}
      aria-labelledby={`${branch.slug}-title`}
    >
      <div className="container branch-detail-grid">
        <div className="branch-detail-visual">
          {branch.image ? (
            <Photo
              media={branch.image}
              className="branch-detail-photo"
              sizes="(min-width: 900px) 45vw, 100vw"
              edit={`${item}.image`}
            />
          ) : null}
          <Parallax className="branch-detail-index-wrap" offset={50}>
            <span className="branch-detail-index" aria-hidden="true">
              {number}
            </span>
          </Parallax>
          <Reveal className="branch-detail-icon" scale={0.6} y={0} delay={0.4}>
            <Icon name={branch.icon} draw strokeWidth={1.6} className="icon-lg" edit={`${item}.icon`} />
          </Reveal>
        </div>

        <div className="branch-detail-body">
          <Reveal y={16}>
            <Editable
              className="kicker"
              k="community.specialties.kicker_prefix"
              value={kickerPrefix}
              before={<span className="kicker-line" aria-hidden="true" />}
              after={<> {number}</>}
            />
          </Reveal>
          <SplitText
            as="h2"
            id={`${branch.slug}-title`}
            text={branch.title}
            className="section-title"
            editKey={`${item}.title`}
          />
          <Reveal delay={0.2}>
            <Editable as="p" className="section-lead" k={`${item}.long_description`} value={branch.long_description} />
          </Reveal>

          <Reveal delay={0.3}>
            <Editable as="h3" className="branch-detail-subtitle" k="community.specialties.focus_title" value={focusTitle} />
          </Reveal>
          <Stagger as="ul" className="check-list">
            {branch.focus.map((f, k) => (
              <StaggerItem as="li" key={f} edit={{ key: `${item}.focus.${k}`, value: f }}>
                <Icon name="check" className="check-icon" strokeWidth={2.4} />
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal delay={0.2}>
            <ul className="chips chips-outline">
              {branch.keywords.map((e, k) => (
                <Editable as="li" key={e} k={`${item}.keywords.${k}`} value={e} />
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </EditableItem>
  );
}
