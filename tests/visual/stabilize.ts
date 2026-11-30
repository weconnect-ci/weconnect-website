import type { Page } from "@playwright/test";

/**
 * Runs before any script of the page:
 * - every element observed by an IntersectionObserver is reported in view at once, so the
 *   scroll reveals (Reveal, Stagger, SplitText, Photo…) reach their final state without scrolling;
 * - lazy images load immediately, so a full-page capture never shows a blur placeholder.
 *
 * Nothing scrolls and the pointer never moves, so Lenis, the parallaxes and the scroll-linked
 * values stay at their scroll-top state, identical from one run to the next.
 */
export async function prepareForCapture(page: Page) {
  await page.addInitScript(() => {
    class InstantIntersectionObserver {
      readonly root = null;
      readonly rootMargin = "0px";
      readonly thresholds = [0];
      private readonly callback: IntersectionObserverCallback;

      constructor(callback: IntersectionObserverCallback) {
        this.callback = callback;
      }

      observe(target: Element) {
        window.setTimeout(() => {
          const rect = target.getBoundingClientRect();
          const entry = {
            target,
            isIntersecting: true,
            intersectionRatio: 1,
            boundingClientRect: rect,
            intersectionRect: rect,
            rootBounds: null,
            time: performance.now(),
          } as IntersectionObserverEntry;
          this.callback([entry], this as unknown as IntersectionObserver);
        }, 0);
      }

      unobserve() {}
      disconnect() {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }
    window.IntersectionObserver = InstantIntersectionObserver as unknown as typeof IntersectionObserver;

    const eager = (node: Node) => {
      if (node instanceof HTMLImageElement) node.loading = "eager";
      if (node instanceof Element) {
        node.querySelectorAll("img[loading='lazy']").forEach((img) => {
          (img as HTMLImageElement).loading = "eager";
        });
      }
    };
    new MutationObserver((records) => {
      for (const record of records) record.addedNodes.forEach(eager);
    }).observe(document, { childList: true, subtree: true });
  });
}

/** Waits for fonts, every image (placeholder removed) and the mount animations. */
export async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForFunction(() =>
    Array.from(document.images).every(
      (img) => img.complete && img.naturalWidth > 0 && !img.style.backgroundImage,
    ),
  );
  // Longest mount sequence: hero intro and scroll cue (delay 1.4 s + 1 s), plus the reveal staggers.
  await page.waitForTimeout(3500);
}

/** Title, meta tags, icons, canonical and JSON-LD: what the pixels do not show. */
export async function headSnapshot(page: Page) {
  return page.evaluate(() => {
    const lines: string[] = [`lang: ${document.documentElement.lang}`, `title: ${document.title}`];
    document.head.querySelectorAll("meta").forEach((m) => {
      const key =
        m.getAttribute("name") ??
        m.getAttribute("property") ??
        m.getAttribute("http-equiv") ??
        (m.hasAttribute("charset") ? "charset" : "?");
      lines.push(`meta ${key}: ${m.getAttribute("content") ?? m.getAttribute("charset") ?? ""}`);
    });
    document.head.querySelectorAll("link[rel]").forEach((l) => {
      const rel = l.getAttribute("rel") ?? "";
      if (/stylesheet|preload|modulepreload|prefetch|preconnect|dns-prefetch/.test(rel)) return;
      lines.push(`link ${rel}: ${l.getAttribute("href")} ${l.getAttribute("type") ?? ""}`.trim());
    });
    document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
      lines.push(`ld+json: ${s.textContent}`);
    });
    return `${lines.join("\n")}\n`;
  });
}

/** Visible text of the page, as rendered at this width. */
export async function textSnapshot(page: Page) {
  const text = await page.evaluate(() => document.body.innerText);
  return `${text.replace(/[ \t]+\n/g, "\n").trim()}\n`;
}
