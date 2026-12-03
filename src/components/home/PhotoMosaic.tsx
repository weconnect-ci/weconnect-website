import { EditableLabel } from "@/components/edit/Editable";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { Photo } from "@/components/ui/Photo";
import type { PageSections } from "@/lib/types";

/** The three frames of the mosaic: position, drift and size are part of the layout. */
const slots = [
  { className: "mosaic-a", offset: 40, sizes: "(min-width: 860px) 55vw, 100vw", delay: 0.5 },
  { className: "mosaic-b", offset: 90, sizes: "(min-width: 860px) 35vw, 100vw", delay: 0.6 },
  { className: "mosaic-c", offset: 140, sizes: "(min-width: 860px) 30vw, 100vw", delay: 0.7 },
] as const;

/** Three photos drifting at different speeds, each tagged with what it evokes. */
export function PhotoMosaic({ content }: { content: PageSections["home"]["mosaic"] }) {
  return (
    <EditableLabel as="section" className="mosaic" k="home.mosaic.label" value={content.label}>
      <div className="container mosaic-grid">
        {slots.map((slot, i) => {
          const item = content.items[i];
          if (!item) return null;
          return (
            <Parallax key={slot.className} className={slot.className} offset={slot.offset}>
              <Photo media={item.image} sizes={slot.sizes} edit={`home.mosaic.items.${i}.image`} />
              <Reveal
                className="mosaic-tag"
                delay={slot.delay}
                y={16}
                edit={{ key: `home.mosaic.items.${i}.tag`, value: item.tag }}
              />
            </Parallax>
          );
        })}
      </div>
    </EditableLabel>
  );
}
