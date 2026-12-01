import { expect, test } from "@playwright/test";
import { renderToStaticMarkup } from "react-dom/server";
import { Partners } from "@/components/home/Partners";
import { Testimonials } from "@/components/home/Testimonials";
import type { Partner, PartnersContent, Testimonial } from "@/lib/types";

/**
 * Sections Partenaires and Témoignages (Q19, consigne 13): rendered from their props
 * only, absent when their list is empty (§11.10), no figure, accessible names built from the
 * registry templates. Public HTML: no `data-edit` outside edit mode.
 */

const heading = { kicker: "Le bureau", title: "Les visages derrière We.Connect.", title_accents: ["visages"], lead: "Les alumni qui font vivre l’association." };

const partnersContent: PartnersContent = { ...heading, kicker: "Partenaires", title: "Ils ouvrent des portes avec nous.", title_accents: ["portes"], link_label: "Site de {name}" };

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
