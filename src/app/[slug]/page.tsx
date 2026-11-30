import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { RichText } from "@/components/ui/RichText";
import { getFreePage, getSite } from "@/lib/api/queries";

type Props = { params: Promise<{ slug: string }> };

/**
 * A slug the backend can give a free page: lowercase words joined by hyphens, 74 characters at
 * most (C16). Anything else is a 404 without an API call.
 */
const FREE_PAGE_SLUG = /^(?=.{1,74}$)[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function freePage(params: Props["params"]) {
  const { slug } = await params;
  return FREE_PAGE_SLUG.test(slug) ? getFreePage(slug) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await freePage(params);
  if (!page) return {};
  return {
    title: page.seo.meta_title ?? page.title,
    ...(page.seo.meta_description ? { description: page.seo.meta_description } : {}),
    alternates: { canonical: `/${(await params).slug}` },
  };
}

/** Free page (legal notice, privacy…) written in the admin (§13 step 6). Reserved slugs are refused by the backend. */
export default async function FreePageRoute({ params }: Props) {
  const page = await freePage(params);
  if (!page) notFound();
  const site = await getSite();

  return (
    <>
      <PageHero
        content={{ kicker: "", title: page.title, title_accents: [], lead: "", image: null, buttons: [] }}
        scrollCue={site.layout.ui.scroll_cue}
        compact
      />
      <section className="section">
        <div className="container">
          <RichText html={page.content_html} className="free-page" />
        </div>
      </section>
    </>
  );
}
