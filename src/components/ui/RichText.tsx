import parse, { type DOMNode, type Element, domToReact, htmlToDOM, type HTMLReactParserOptions } from "html-react-parser";
import { createElement, Fragment, isValidElement, type ReactNode } from "react";

/**
 * Rich text served by the API (`body_html`, `content_html`), rendered without
 * `dangerouslySetInnerHTML` (ARCHITECTURE §11.4, defence in depth): the HTML is parsed by
 * html-react-parser and only the backend allow-list survives.
 * - Elements: p, br, strong, em, h2, h3, ul, ol, li, blockquote, and a[href].
 * - Links: https:, mailto: and tel:, always with rel="noopener noreferrer"; and internal paths
 *   (C23): `/…` but never `//…` nor a backslash or a control character, which a browser could
 *   read as another host.
 * - Every other attribute (style, class, id, on*…) is dropped. An unknown element is unwrapped
 *   (its text is kept); script-like elements are removed with their content.
 */

const ALLOWED = new Set(["p", "br", "strong", "em", "h2", "h3", "ul", "ol", "li", "blockquote", "a"]);

const DROPPED = new Set([
  "script", "style", "svg", "math", "iframe", "frame", "frameset", "object", "embed", "applet",
  "template", "noscript", "textarea", "select", "option", "button", "form", "input", "title",
  "head", "meta", "link", "base", "img", "picture", "source", "video", "audio", "canvas",
]);

const EXTERNAL_HREF = /^(https:\/\/|mailto:|tel:)/i;

/** `/rejoindre`, `/evenements/gala#programme`: one leading slash, then no slash, backslash or control character. */
const INTERNAL_HREF = /^\/(?![\/\\])[^\\\u0000-\u001f\u007f\s]*$/;

/**
 * Node kinds are compared by `type`, not `instanceof`: the parser and html-react-parser may load
 * two copies of domhandler (ESM and CommonJS builds), and `instanceof` would then fail.
 */
const isElement = (node: DOMNode): node is Element => node.type === "tag" || node.type === "script" || node.type === "style";
const isBlankText = (node: DOMNode) => node.type === "text" && "data" in node && String(node.data).trim() === "";

/** Link target if its scheme is allowed, otherwise `null` (the text is kept without a link). */
export function safeHref(href: string | undefined) {
  const value = href?.trim() ?? "";
  return EXTERNAL_HREF.test(value) || INTERNAL_HREF.test(value) ? value : null;
}

/** An internal path stays on the site: no `rel`, which only concerns external links. */
const isInternal = (href: string) => href.startsWith("/");

const options: HTMLReactParserOptions = {
  replace(node) {
    if (!isElement(node)) return node.type === "text" ? undefined : <Fragment />;
    const name = node.name.toLowerCase();
    if (DROPPED.has(name)) return <Fragment />;
    const children = domToReact(node.children as DOMNode[], options);
    if (!ALLOWED.has(name)) return <>{children}</>;
    if (name === "br") return <br />;
    if (name === "a") {
      const href = safeHref(node.attribs.href);
      if (href && isInternal(href)) return <a href={href}>{children}</a>;
      return href ? (
        <a href={href} rel="noopener noreferrer">
          {children}
        </a>
      ) : (
        <>{children}</>
      );
    }
    return createElement(name, null, children);
  },
};

/** Sanitised React tree of an HTML string (inline use, no block handling). */
export function richTextToReact(html: string): ReactNode {
  return parse(html, options);
}

export function RichText({
  html,
  leadClassName,
  renderBlock,
  className,
}: {
  html: string;
  /** Class of the first paragraph (story pages: `story-lead`). */
  leadClassName?: string;
  /** Wraps each top-level block, e.g. in a reveal animation. */
  renderBlock?: (block: ReactNode, index: number) => ReactNode;
  /** Wrapper element class; without it, the blocks are rendered without a wrapper. */
  className?: string;
}) {
  let leadDone = false;
  const blocks: ReactNode[] = [];

  htmlToDOM(html).forEach((node) => {
    if (isBlankText(node as DOMNode)) return;
    const rendered = domToReact([node as DOMNode], options);
    let block: ReactNode = Array.isArray(rendered) ? <>{rendered}</> : rendered;
    if (block === null || block === undefined || typeof block === "boolean") return;

    if (isValidElement(block) && block.type === "p") {
      if (!leadDone && leadClassName) {
        block = createElement("p", { className: leadClassName }, (block.props as { children?: ReactNode }).children);
      }
      leadDone = true;
    }

    const index = blocks.length;
    blocks.push(renderBlock ? renderBlock(block, index) : <Fragment key={index}>{block}</Fragment>);
  });

  return className ? <div className={className}>{blocks}</div> : <>{blocks}</>;
}
