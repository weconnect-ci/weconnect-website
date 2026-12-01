import { expect, test } from "@playwright/test";
import { renderToStaticMarkup } from "react-dom/server";
import { Board } from "@/components/about/Board";
import { Partners } from "@/components/home/Partners";
import { Testimonials } from "@/components/home/Testimonials";
import type { BoardContent, BoardMember, Partner, PartnersContent, Testimonial } from "@/lib/types";

/**
 * Sections Bureau, Partenaires and Témoignages (Q3, Q19, consigne 13): rendered from their props
 * only, absent when their list is empty (§11.10), no figure, accessible names built from the
 * registry templates. Public HTML: no `data-edit` outside edit mode.
 */

const heading = { kicker: "Le bureau", title: "Les visages derrière We.Connect.", title_accents: ["visages"], lead: "Les alumni qui font vivre l’association." };

const boardContent: BoardContent = { ...heading, linkedin_label: "Profil LinkedIn de {name}" };
const partnersContent: PartnersContent = { ...heading, kicker: "Partenaires", title: "Ils ouvrent des portes avec nous.", title_accents: ["portes"], link_label: "Site de {name}" };

const member = (overrides: Partial<BoardMember> = {}): BoardMember => ({
  first_name: "Aïcha",
  last_name: "Koné",
  position: { name: "Présidente" },
  photo: null,
  job_title: "Data analyst",
  company: "Studio Plateau",
  linkedin_url: "https://www.linkedin.com/in/exemple",
  specialty: { title: "Data & IA" },
  cohort: { name: "Cohorte 2" },
  ...overrides,
});

test("Bureau : rien sans membre, y compris tant que /board n'existe pas", () => {
  expect(renderToStaticMarkup(<Board content={boardContent} members={undefined} prefix="about.board" />)).toBe("");
  expect(renderToStaticMarkup(<Board content={boardContent} members={[]} prefix="about.board" />)).toBe("");
});

test("Bureau : nom, poste, métier, branche et lien LinkedIn nommé par le modèle", () => {
  const html = renderToStaticMarkup(
    <Board content={boardContent} members={[member(), member({ first_name: "Yao", last_name: "Kouassi", position: { name: "Trésorier" }, linkedin_url: null, job_title: null, company: null, specialty: null, cohort: null })]} prefix="about.board" />,
  );
  expect(html).toContain('aria-labelledby="about-board-title"');
  expect(html).toContain("Aïcha Koné");
  expect(html).toContain("Présidente");
  expect(html).toContain("Data analyst · Studio Plateau");
  expect(html).toContain("Data &amp; IA · Cohorte 2");
  expect(html).toContain('href="https://www.linkedin.com/in/exemple"');
  expect(html).toContain("Profil LinkedIn de Aïcha Koné");
  // Second member: no link, no empty line, initials instead of a photo.
  expect(html.match(/member-linkedin"/g)).toHaveLength(1);
  expect(html).toContain(">YK<");
  expect(html).not.toContain("data-edit");
});

const partner = (overrides: Partial<Partner> = {}): Partner => ({
  id: 7,
  name: "Akwaba Tech",
  logo: null,
  url: "https://example.com/akwaba",
  description: "Stages et premières missions.",
  ...overrides,
});

test("Partenaires : rien sans partenaire", () => {
  expect(renderToStaticMarkup(<Partners content={partnersContent} partners={[]} prefix="home.partners" />)).toBe("");
});

test("Partenaires : lien seulement vers un vrai site, nommé « Site de {name} »", () => {
  const html = renderToStaticMarkup(
    <Partners content={partnersContent} partners={[partner(), partner({ id: 8, name: "Baobab Data", url: null, description: null })]} prefix="home.partners" />,
  );
  expect(html).toContain('href="https://example.com/akwaba"');
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).toContain('<span class="sr-only">Site de Akwaba Tech</span>');
  // The visible name is part of the accessible name (WCAG 2.5.3), so it is hidden inside the link only.
  expect(html).toContain('<span class="partner-name" aria-hidden="true">Akwaba Tech</span>');
  expect(html).toContain('<div class="partner-card"><span class="partner-logo"></span><span class="partner-name">Baobab Data</span></div>');
  expect(html.match(/<a /g)).toHaveLength(1);
  expect(html).not.toContain("data-edit");
});

const testimonial = (overrides: Partial<Testimonial> = {}): Testimonial => ({
  id: 3,
  author_name: "Mariam Traoré",
  author_role: null,
  quote: "Les rencontres du réseau m’ont ouvert des portes.",
  photo: null,
  ...overrides,
});

test("Témoignages : rien sans témoignage publié", () => {
  expect(renderToStaticMarkup(<Testimonials content={heading} testimonials={[]} />)).toBe("");
});

test("Témoignages : citation, auteur et rôle, sans rôle vide", () => {
  const html = renderToStaticMarkup(
    <Testimonials content={heading} testimonials={[testimonial(), testimonial({ id: 4, author_name: "Yao Kouassi", author_role: "Mentor du réseau" })]} />,
  );
  expect(html).toContain("<blockquote><p class=\"quote-text\">Les rencontres du réseau m’ont ouvert des portes.</p></blockquote>");
  expect(html).toContain('<strong class="quote-name">Mariam Traoré</strong>');
  expect(html).toContain('<span class="quote-role">Mentor du réseau</span>');
  expect(html.match(/quote-role/g)).toHaveLength(1);
  expect(html).toContain(">MT<");
  expect(html).not.toContain("data-edit");
});
