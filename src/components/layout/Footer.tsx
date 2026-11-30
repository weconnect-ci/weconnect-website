import Link from "next/link";
import { SplitText } from "@/components/motion/SplitText";
import { Logo } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import { fillTemplate } from "@/lib/format";
import { navLinksOf } from "@/lib/navigation";
import type { ContactSettings, LayoutFooter, LayoutHeader, SiteLogos } from "@/lib/types";

export function Footer({
  footer,
  header,
  contact,
  tagline,
  logos,
}: {
  footer: LayoutFooter;
  /** Menu labels, reused by the « Explorer » column. */
  header: LayoutHeader;
  contact: ContactSettings;
  /** `identity.tagline` */
  tagline: string;
  logos: SiteLogos;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-intro">
            <Logo tone="light" tagline={tagline} className="logo footer-logo" logos={logos} />
            <p>{footer.intro}</p>
          </div>

          <div className="footer-col">
            <h2>{footer.explore_title}</h2>
            <ul>
              <li>
                <Link href="/">{header.home_label}</Link>
              </li>
              {navLinksOf(header).map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h2>{footer.contact_title}</h2>
            <ul>
              {contact.phone_display ? (
                <li>
                  <a href={`tel:${contact.phone_e164 ?? ""}`}>
                    <Icon name="phone" className="footer-icon" />
                    {contact.phone_display}
                  </a>
                </li>
              ) : null}
              {contact.email ? (
                <li>
                  <a href={`mailto:${contact.email}`}>
                    <Icon name="mail" className="footer-icon" />
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {contact.city ? (
                <li>
                  <span>
                    <Icon name="pin" className="footer-icon" />
                    {contact.city}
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
        <span>{fillTemplate(footer.copyright, { year })}</span>
        {footer.show_tagline ? <span>{tagline}.</span> : null}
      </div>
    </footer>
  );
}
