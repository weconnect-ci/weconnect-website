import { expect, test } from "@playwright/test";
import { renderToStaticMarkup } from "react-dom/server";
import { RichText, safeHref } from "@/components/ui/RichText";

/** ARCHITECTURE §11.4: same allow-list as the backend, as a defence in depth. */

const render = (html: string, props: Partial<Parameters<typeof RichText>[0]> = {}) =>
  renderToStaticMarkup(<RichText html={html} {...props} />);

test("keeps the allow-listed elements", () => {
  const html =
    "<h2>Titre</h2><p>Un <strong>mot</strong> et <em>un autre</em>,<br>à la ligne.</p><h3>Sous-titre</h3>" +
    "<ul><li>un</li></ul><ol><li>deux</li></ol><blockquote>cité</blockquote>";
  expect(render(html)).toBe(html.replace("<br>", "<br/>"));
});

test("removes scripts and dangerous elements with their content", () => {
  expect(render('<p>a</p><script>alert(1)</script><style>p{}</style><iframe src="https://x.test"></iframe><p>b</p>')).toBe("<p>a</p><p>b</p>");
  expect(render('<p>photo <img src="x" onerror="alert(1)"> ici</p>')).toBe("<p>photo  ici</p>");
});

test("drops every attribute: style, class, id, on* handlers", () => {
  expect(render('<p style="color:red" class="x" id="y" onclick="alert(1)">texte</p>')).toBe("<p>texte</p>");
});

test("unwraps unknown elements and keeps their text", () => {
  // Same result as the backend sanitizer: the element goes, its text stays.
  expect(render("<h1>Grand</h1><div><p>dans un div</p></div><p><span>mot</span></p>")).toBe("Grand<p>dans un div</p><p>mot</p>");
});

test("keeps https, mailto and tel links with rel, and turns any other link into text", () => {
  expect(render('<p><a href="https://weconnect.test/rejoindre" target="_blank">Rejoindre</a></p>')).toBe(
    '<p><a href="https://weconnect.test/rejoindre" rel="noopener noreferrer">Rejoindre</a></p>',
  );
  expect(render('<p><a href="mailto:contact@example.test">écrire</a> <a href="tel:+2250102030405">appeler</a></p>')).toContain('href="tel:+2250102030405"');
  for (const href of ["javascript:alert(1)", " JAVASCRIPT:alert(1)", "data:text/html,x", "http://insecure.test", "relative", "//evil.test"]) {
    expect(render(`<p><a href="${href}">lien</a></p>`), href).toBe("<p>lien</p>");
  }
  expect(safeHref(" https://ok.test ")).toBe("https://ok.test");
});

test("keeps internal paths (C23) without rel, and refuses what a browser reads as another host", () => {
  expect(render('<p><a href="/rejoindre">Rejoindre</a></p>')).toBe('<p><a href="/rejoindre">Rejoindre</a></p>');
  expect(render('<p><a href="/evenements/gala-2027#programme">programme</a></p>')).toBe(
    '<p><a href="/evenements/gala-2027#programme">programme</a></p>',
  );
  expect(safeHref("/")).toBe("/");
  for (const href of ["//evil.test", "/\\evil.test", "/\\/evil.test", "/\tevil", "/a\nb", "/a b", "\\evil.test", "/a\\b"]) {
    expect(safeHref(href), JSON.stringify(href)).toBeNull();
  }
});

test("styles the first paragraph as the lead and wraps each block", () => {
  const markup = render("<h2>Intro</h2>\n<p>premier</p>\n<p>second</p>", {
    leadClassName: "story-lead",
    renderBlock: (block, index) => (
      <section key={index} data-index={index}>
        {block}
      </section>
    ),
  });
  expect(markup).toBe(
    '<section data-index="0"><h2>Intro</h2></section><section data-index="1"><p class="story-lead">premier</p></section><section data-index="2"><p>second</p></section>',
  );
});

test("decodes entities like the current story pages, without injecting HTML", () => {
  expect(render("<p>R&amp;D &lt;b&gt; « 5&nbsp;000 F »</p>")).toBe("<p>R&amp;D &lt;b&gt; « 5\u00a0000 F »</p>");
});
