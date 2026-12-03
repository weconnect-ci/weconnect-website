import { EditableTemplate } from "@/components/edit/Editable";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { MediaImage } from "@/components/ui/MediaImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { headingKeys, type PrefixWith } from "@/lib/edit/keys";
import { initials } from "@/lib/format";
import type { BoardContent, BoardMember } from "@/lib/types";

/** Sections « Bureau » of the registry (À propos; home and community where it is hidden at first). */
export type BoardPrefix = PrefixWith<"linkedin_label">;

/**
 * Bureau (Q3, A.2): the faces behind We.Connect. One intention: put names and faces on the
 * association. Portraits in a grid; position, job and branch under the name; LinkedIn when the
 * member shared it. The data comes from the `board` relation of the page, the list of `GET /board`
 * (lot F6, §11.10: never an e-mail nor a phone number). Not rendered without a visible member
 * (displayed, with consent, active status and an active position). Members are records of the
 * Members module, not zones of the editor: only the heading and the LinkedIn label template are
 * annotated.
 */
export function Board({ content, members, prefix }: { content: BoardContent; members: BoardMember[] | undefined; prefix: BoardPrefix }) {
  if (!members?.length) return null;
  const id = `${prefix.replace(".", "-")}-title`;

  return (
    <section className="section board" aria-labelledby={id}>
      <div className="container">
        <SectionHeading
          id={id}
          kicker={content.kicker}
          title={content.title}
          accents={content.title_accents}
          lead={content.lead}
          edit={headingKeys(prefix)}
        />
        <Stagger as="ul" className="board-grid" stagger={0.08}>
          {members.map((member) => {
            const name = `${member.first_name} ${member.last_name}`.trim();
            const job = [member.job_title, member.company].filter(Boolean).join(" · ");
            const origin = [member.specialty?.title, member.cohort?.name].filter(Boolean).join(" · ");
            return (
              <StaggerItem as="li" key={`${name}-${member.position.name}`} className="member">
                <div className="member-photo">
                  {member.photo ? (
                    <MediaImage media={member.photo} alt="" fill sizes="(min-width: 1100px) 280px, (min-width: 640px) 30vw, 45vw" style={{ objectFit: "cover" }} />
                  ) : (
                    <span className="member-initials" aria-hidden="true">{initials(name)}</span>
                  )}
                </div>
                <div className="member-body">
                  <p className="member-position">{member.position.name}</p>
                  <h3 className="member-name">{name}</h3>
                  {job ? <p className="member-job">{job}</p> : null}
                  {origin ? <p className="member-origin">{origin}</p> : null}
                  {member.linkedin_url ? (
                    <a className="member-linkedin" href={member.linkedin_url} rel="noopener noreferrer">
                      <Icon name="linkedin" className="member-linkedin-icon" />
                      <EditableTemplate k={`${prefix}.linkedin_label`} value={content.linkedin_label} values={{ name }} className="sr-only" />
                    </a>
                  ) : null}
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
