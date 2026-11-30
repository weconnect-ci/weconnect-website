import { Editable } from "@/components/edit/Editable";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { ButtonLink } from "@/components/ui/Button";
import type { PageSections } from "@/lib/types";

export function Manifesto({ content }: { content: PageSections["home"]["manifesto"] }) {
  return (
    <section className="section manifesto" aria-labelledby="manifesto-title">
      <div className="container">
        <Reveal y={16}>
          <Editable
            as="h2"
            className="kicker"
            id="manifesto-title"
            k="home.manifesto.kicker"
            value={content.kicker}
            before={<span className="kicker-line" aria-hidden="true" />}
          />
        </Reveal>
        <ScrollWords
          className="manifesto-text"
          accents={content.text_accents}
          text={content.text}
          editKey="home.manifesto.text"
          accentsKey="home.manifesto.text_accents"
        />
        <Reveal className="manifesto-foot" delay={0.1}>
          <Editable as="p" k="home.manifesto.foot_text" value={content.foot_text} />
          <ButtonLink
            href={content.button_href}
            variant="outline"
            edit={{ label: "home.manifesto.button_label", href: "home.manifesto.button_href" }}
          >
            {content.button_label}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
