/**
 * Changes accepted on purpose since the reference captures, applied to the reference and to the
 * page before a text comparison. Everything else must stay identical.
 *
 * - Images (§21, point 3; C7): photos are the backend variants, and `og:image` / `twitter:image`
 *   the JPEG `share` variant, with its dimensions. Image lines are compared without their URL and
 *   the dimension lines are ignored.
 * - 404 title (C6): « Page introuvable », from its `page_seo` row. Since free pages (`/[slug]`,
 *   §13 step 6), an unknown path reaches the 404 through `notFound()`: Next then prints the same
 *   head tags in another order. The 404 tags are compared sorted.
 * - Sitemap (§7.1, §13 step 3): the entries, their order and their dates come from `GET /sitemap`
 *   (`<lastmod>`). The order has no meaning in a sitemap: the `<url>` blocks are compared sorted.
 *   `/cotisation` and `/cotisation/verifier` (C32, 10th design wave) came after the reference: their
 *   blocks are left out of the comparison.
 */
type Change = { files: RegExp; apply: (text: string) => string };

const changes: Change[] = [
  {
    files: /--meta\.txt$/,
    apply: (text) =>
      text
        .split("\n")
        .filter((line) => !/^meta og:image:(width|height|alt): /.test(line))
        .map((line) => line.replace(/^(meta (?:og|twitter):image): .*$/, "$1: <image>"))
        .join("\n"),
  },
  {
    files: /^404--meta\.txt$/,
    apply: (text) =>
      text
        .replace(/^title: .*$/m, "title: Page introuvable | We.Connect")
        .split("\n")
        .sort()
        .join("\n"),
  },
  {
    files: /^sitemap-xml\.txt$/,
    apply: (text) => {
      const body = text.replace(/<lastmod>[^<]*<\/lastmod>\n?/g, "");
      const urls = (body.match(/<url>[\s\S]*?<\/url>/g) ?? []).filter((url) => !/<loc>[^<]*\/cotisation(\/verifier)?<\/loc>/.test(url));
      const start = body.indexOf("<url>");
      const end = body.lastIndexOf("</url>") + "</url>".length;
      return start < 0 ? body : `${body.slice(0, start)}${[...urls].sort().join("\n")}${body.slice(end)}`;
    },
  },
];

export function acceptedChanges(file: string, text: string) {
  return changes.reduce((current, change) => (change.files.test(file) ? change.apply(current) : current), text);
}
