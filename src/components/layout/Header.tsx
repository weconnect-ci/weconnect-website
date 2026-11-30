"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getLenis } from "@/components/layout/SmoothScroll";
import { easeOut } from "@/components/motion/Reveal";
import { Logo } from "@/components/ui/BrandMark";
import { navLinksOf } from "@/lib/navigation";
import { Icon } from "@/components/ui/Icon";
import { useZones } from "@/components/edit/EditContext";
import type { ContactSettings, LayoutHeader, SiteLogos } from "@/lib/types";

export function Header({
  labels,
  contact,
  logos,
}: {
  labels: LayoutHeader;
  contact: ContactSettings;
  logos: SiteLogos;
}) {
  const navLinks = navLinksOf(labels);
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const zone = useZones([
    ...navLinks.map((l) => l.key),
    "layout.header.brand_label",
    "layout.header.nav_label",
    "layout.header.mobile_nav_label",
    "layout.header.cta_label",
    "layout.header.home_label",
    "layout.header.menu_open_label",
    "layout.header.menu_close_label",
    "settings.contact.phone_display",
    "settings.contact.email",
    "settings.contact.city",
  ]);
  const [brandLabel, brandAttrs] = zone("layout.header.brand_label", labels.brand_label);
  const [navLabel, navAttrs] = zone("layout.header.nav_label", labels.nav_label);
  const [mobileNavLabel, mobileNavAttrs] = zone("layout.header.mobile_nav_label", labels.mobile_nav_label);
  const [ctaLabel, ctaAttrs] = zone("layout.header.cta_label", labels.cta_label);
  const [menuLabel, menuAttrs] = zone(
    open ? "layout.header.menu_close_label" : "layout.header.menu_open_label",
    open ? labels.menu_close_label : labels.menu_open_label,
  );

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 400 && y > prev + 2);
    if (y < prev - 2) setHidden(false);
  });

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const lenis = getLenis();
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.classList.toggle("menu-open", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <motion.header
        className={`site-header${scrolled && !open ? " is-scrolled" : ""}`}
        animate={{ y: hidden && !open ? "-110%" : "0%" }}
        transition={{ duration: 0.45, ease: easeOut }}
      >
        <div className="container nav-inner">
          <Link className="brand" href="/" aria-label={brandLabel} {...brandAttrs}>
            <Logo tone={scrolled && !open ? "color" : "light"} logos={logos} priority />
          </Link>

          <nav aria-label={navLabel} className="nav-desktop" {...navAttrs}>
            <ul className="nav-links">
              {navLinks.filter((l) => l.href !== "/rejoindre").map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={isActive(link.href) ? "is-active" : undefined}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    {...zone(link.key, link.label)[1]}
                  >
                    <span className="nav-link-roll">
                      <span className="nav-link-text" data-text={zone(link.key, link.label)[0]}>
                        {zone(link.key, link.label)[0]}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-right">
            <Link className="nav-cta" href="/rejoindre" {...ctaAttrs}>
              {ctaLabel}
              <Icon name="arrowUpRight" className="nav-cta-icon" strokeWidth={2.4} />
            </Link>
            <button
              className={`menu-toggle${open ? " is-open" : ""}`}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="sr-only" {...menuAttrs}>
                {menuLabel}
              </span>
              <span className="menu-toggle-bar is-top" />
              <span className="menu-toggle-bar is-bottom" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="mobile-menu"
            id="mobile-menu"
            data-lenis-prevent
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label={mobileNavLabel} className="container" {...mobileNavAttrs}>
              <ul className="mobile-menu-links">
                {[{ href: "/", label: labels.home_label, key: "layout.header.home_label" as const }, ...navLinks].map((link, i) => (
                  <li key={link.href} className="mobile-menu-item">
                    <motion.div
                      initial={{ y: "110%" }}
                      animate={{ y: "0%" }}
                      exit={{ y: "110%" }}
                      transition={{ duration: 0.7, ease: easeOut, delay: 0.15 + i * 0.06 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={pathname === link.href ? "page" : undefined}
                        {...zone(link.key, link.label)[1]}
                      >
                        {/* Fixed list of 7 links. Kept as two text nodes: Chromium shapes each node
                            separately, and a single "01" node shifts the label by 0.02 px. */}
                        <span className="mobile-menu-index">0{i + 1}</span>
                        {zone(link.key, link.label)[0]}
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
              <motion.div
                className="mobile-menu-foot"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.5 }}
              >
                {contact.phone_display ? (
                  <a href={`tel:${contact.phone_e164 ?? ""}`} {...zone("settings.contact.phone_display", contact.phone_display)[1]}>
                    {zone("settings.contact.phone_display", contact.phone_display)[0]}
                  </a>
                ) : null}
                {contact.email ? (
                  <a href={`mailto:${contact.email}`} {...zone("settings.contact.email", contact.email)[1]}>
                    {zone("settings.contact.email", contact.email)[0]}
                  </a>
                ) : null}
                {contact.city ? (
                  <span {...zone("settings.contact.city", contact.city)[1]}>{zone("settings.contact.city", contact.city)[0]}</span>
                ) : null}
              </motion.div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
