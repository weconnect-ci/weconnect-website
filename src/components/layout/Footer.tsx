import Link from "next/link";
import { Editable, EditableTemplate } from "@/components/edit/Editable";
import { EditableLink } from "@/components/edit/EditableLink";
import { FooterTagline } from "@/components/layout/FooterTagline";
import { SplitText } from "@/components/motion/SplitText";
import { Logo } from "@/components/ui/BrandMark";
import { Icon, type SocialNetwork } from "@/components/ui/Icon";
import { navLinksOf } from "@/lib/navigation";
import type { ContactSettings, FooterPage, LayoutFooter, LayoutHeader, SiteLogos, SocialSettings } from "@/lib/types";

/** Display order and names of the networks (proper nouns, not content). */
const networks: { key: SocialNetwork; name: string }[] = [
  { key: "facebook", name: "Facebook" },
  { key: "linkedin", name: "LinkedIn" },
  { key: "instagram", name: "Instagram" },
  { key: "tiktok", name: "TikTok" },
  { key: "youtube", name: "YouTube" },
  { key: "x", name: "X" },
];

export function Footer({
  footer,
  header,
  contact,
  tagline,
  logos,
  social,
  pages,
}: {
  footer: LayoutFooter;
  /** Menu labels, reused by the « Explorer » column. */
  header: LayoutHeader;
  contact: ContactSettings;
  /** `identity.tagline` */
  tagline: string;
  logos: SiteLogos;
  /** `social` settings: only the filled networks are shown. */
  social: SocialSettings;
  /** Free pages flagged `show_in_footer`. */
  pages: FooterPage[];
}) {
  const year = new Date().getFullYear();
  const socialLinks = networks.flatMap((n) => (social[n.key] ? [{ ...n, href: social[n.key] as string }] : []));
  // Galleries sit right after the events (Q14: no entry in the main menu).
  const exploreLinks = navLinksOf(header).flatMap((link) =>
    link.href === "/evenements"
      ? [
          link,
          {
            href: "/galeries",
            label: footer.galleries_link_label,
            key: "layout.footer.galleries_link_label" as const,
            className: "footer-gallery-link",
          },
        ]
      : [link],
  );

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-intro">
            <Logo tone="light" tagline={tagline} className="logo footer-logo" logos={logos} />
            <Editable as="p" k="layout.footer.intro" value={footer.intro} />
            {socialLinks.length ? (
              <ul className="footer-social">
                {socialLinks.map((n) => (
                  <li key={n.key}>
                    <a href={n.href} aria-label={n.name} rel="noopener noreferrer">
                      <Icon name={n.key} className="footer-social-icon" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="footer-col">
            <Editable as="h2" k="layout.footer.explore_title" value={footer.explore_title} />
            <ul>
              <li>
                <EditableLink href="/" label={header.home_label} labelKey="layout.header.home_label" />
              </li>
              {exploreLinks.map((link) => (
                <li key={link.href} className={"className" in link ? link.className : undefined}>
                  <EditableLink href={link.href} label={link.label} labelKey={link.key} />
                </li>
              ))}
            </ul>
          </div>

          {/* Members (C32): their dues and « Vérifier un paiement », since /cotisation exists. */}
          <div className="footer-col footer-members">
            <Editable as="h2" k="layout.footer.members_title" value={footer.members_title} />
            <ul>
              <li>
                <EditableLink href="/cotisation" label={footer.dues_link_label} labelKey="layout.footer.dues_link_label" />
              </li>
              <li>
                <EditableLink href="/cotisation/verifier" label={footer.verify_link_label} labelKey="layout.footer.verify_link_label" />
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <Editable as="h2" k="layout.footer.contact_title" value={footer.contact_title} />
            <ul>
              {contact.phone_display ? (
                <li>
                  <a href={`tel:${contact.phone_e164 ?? ""}`}>
                    <Icon name="phone" className="footer-icon" />
                    <Editable k="settings.contact.phone_display" value={contact.phone_display} />
                  </a>
                </li>
              ) : null}
              {contact.email ? (
                <li>
                  <a href={`mailto:${contact.email}`}>
                    <Icon name="mail" className="footer-icon" />
                    <Editable k="settings.contact.email" value={contact.email} />
                  </a>
                </li>
              ) : null}
              {contact.city ? (
                <li>
                  <span>
                    <Icon name="pin" className="footer-icon" />
                    <Editable k="settings.contact.city" value={contact.city} />
                  </span>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-giant" aria-hidden="true">
        <SplitText as="div" by="char" text="WE.CONNECT" stagger={0.05} className="footer-giant-text" />
      </div>

      <div className="container footer-bottom">
        <EditableTemplate k="layout.footer.copyright" value={footer.copyright} values={{ year }} />
        {pages.length ? (
          <ul className="footer-legal">
            {pages.map((page) => (
              <li key={page.slug}>
                <Link href={`/${page.slug}`}>{page.title}</Link>
              </li>
            ))}
          </ul>
        ) : null}
        <FooterTagline show={footer.show_tagline} tagline={tagline} />
      </div>
    </footer>
  );
}
