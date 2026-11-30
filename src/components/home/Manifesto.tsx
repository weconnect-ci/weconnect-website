import { Reveal } from "@/components/motion/Reveal";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { ButtonLink } from "@/components/ui/Button";
import type { PageSections } from "@/lib/types";

export function Manifesto({ content }: { content: PageSections["home"]["manifesto"] }) {
  return (
    <section className="section manifesto" aria-labelledby="manifesto-title">
      <div className="container">
        <Reveal y={16}>
          <h2 className="kicker" id="manifesto-title">
            <span className="kicker-line" aria-hidden="true" />
            {content.kicker}
          </h2>
        </Reveal>
        <ScrollWords
          className="manifesto-text"
          accents={content.text_accents}
          text={content.text}
        />
        <Reveal className="manifesto-foot" delay={0.1}>
          <p>{content.foot_text}</p>
          <ButtonLink href={content.button_href} variant="outline">
            {content.button_label}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
