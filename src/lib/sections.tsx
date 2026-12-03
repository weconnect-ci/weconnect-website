import { Fragment, type ReactNode } from "react";
import { DraftMarks } from "@/components/edit/DraftMarks";
import type { PageData, PageKey, PageSection, PageSections, SectionKey } from "@/lib/types";

/** One renderer per section key of the page; TypeScript checks each content shape. */
export type SectionRenderers<K extends PageKey> = {
  [S in SectionKey<K>]: (content: PageSections[K][S]) => ReactNode;
};

/**
 * Renders the sections in the order given by the content source (ARCHITECTURE §13, step 3).
 * An unknown key is skipped, and reported outside production.
 */
export function renderSections<K extends PageKey>(
  sections: PageSection<K>[],
  renderers: SectionRenderers<K>,
  /** Preview: sections and items shown by the changeset only, badged « Brouillon » (§8.6). */
  draftOnly?: readonly string[],
): ReactNode[] {
  const marks = draftOnly?.length ? [<DraftMarks key="draft-marks" keys={draftOnly} />] : [];
  return [...renderSectionList(sections, renderers), ...marks];
}

function renderSectionList<K extends PageKey>(sections: PageSection<K>[], renderers: SectionRenderers<K>): ReactNode[] {
  return sections.map((section) => {
    const render = renderers[section.key] as ((content: unknown) => ReactNode) | undefined;
    if (!render) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`Section ignorée, aucun composant pour « ${section.key} ».`);
      }
      return null;
    }
    return <Fragment key={section.id ?? section.key}>{render(section.content)}</Fragment>;
  });
}

/** Content of one section, for templates that only read labels (`event_detail.labels`…). */
export function sectionContent<K extends PageKey, S extends SectionKey<K>>(
  page: PageData<K>,
  key: S,
): PageSections[K][S] {
  const section = page.sections.find((s) => s.key === key);
  if (!section) throw new Error(`Section « ${key} » absente de la page « ${page.key} ».`);
  return section.content as PageSections[K][S];
}
