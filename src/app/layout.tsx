import type { Metadata, Viewport } from "next";
import { Figtree, Syne } from "next/font/google";
import { draftMode } from "next/headers";
import { connection } from "next/server";
import { EditableLink } from "@/components/edit/EditableLink";
import { EditProvider } from "@/components/edit/EditProvider";
import { Cursor } from "@/components/layout/Cursor";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { SiteLogosProvider } from "@/components/layout/SiteLogos";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { getPreviewSession, getSite } from "@/lib/api/queries";
import { siteConfig } from "@/lib/config";
import { jsonLd, organizationJsonLd } from "@/lib/json-ld";
import { editSession } from "@/lib/edit/session";
import { mediaSrc, shareImage } from "@/lib/media";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { identity, seo } = await getSite();
  const og = identity.default_og_image ? shareImage(identity.default_og_image) : null;
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: seo.default_title,
      template: seo.title_template,
    },
    description: identity.description,
    keywords: seo.keywords,
    authors: [{ name: identity.site_name }],
    creator: identity.site_name,
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: siteConfig.url,
      siteName: identity.site_name,
      title: seo.og_title,
      description: seo.og_description,
      images: og ? [og] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.og_title,
      description: seo.twitter_description,
      images: og ? [og.url] : undefined,
    },
    icons: {
      // The SVG icons of the code stay the fallback (ARCHITECTURE §13, step 13).
      icon: [
        identity.favicon
          ? { url: mediaSrc(identity.favicon) }
          : { url: "/icons/favicon.svg", type: "image/svg+xml" },
      ],
      apple: [{ url: "/icons/logo.svg" }],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#044E8F",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Rendered at request time (ADR-03): no API read during `next build`. Every read still goes
  // through the tagged data cache, so a render only assembles cached data.
  await connection();
  const site = await getSite();
  const { header, footer, ui } = site.layout;
  const logos = { logo: site.identity.logo, logo_on_dark: site.identity.logo_on_dark };
  // Draft mode only (§8.3): read after `getSite()`, whose answer tells whether the token still works.
  const session = (await draftMode()).isEnabled ? await editSession() : null;
  // `GET /preview/session`: the number of changes shown in the preview bar.
  const changes = session?.status === "active" ? ((await getPreviewSession())?.changeset.changes_count ?? null) : null;

  const page = (
    <>
      <EditableLink className="skip-link" href="#contenu" label={ui.skip_link} labelKey="layout.ui.skip_link" />
      <SmoothScroll />
      <ScrollProgress />
      <Header labels={header} contact={site.contact} logos={logos} />
      <main id="contenu">
        <SiteLogosProvider value={logos}>{children}</SiteLogosProvider>
      </main>
      <Footer
        footer={footer}
        header={header}
        contact={site.contact}
        tagline={site.identity.tagline}
        logos={logos}
        social={site.social}
        pages={site.footer_pages}
      />
      <Cursor />
    </>
  );

  return (
    <html lang="fr" className={`${syne.variable} ${figtree.variable}`}>
      <body suppressHydrationWarning>
        <script {...jsonLd(organizationJsonLd(site))} />
        {session ? (
          <EditProvider session={session} changes={changes}>
            {page}
          </EditProvider>
        ) : (
          page
        )}
      </body>
    </html>
  );
}
