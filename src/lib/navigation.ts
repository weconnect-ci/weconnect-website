import type { LayoutHeader } from "@/lib/types";

/** URLs and order of the menu are fixed (annexe A.0); only the labels are content. */
const navItems = [
  { href: "/a-propos", label: "label_about" },
  { href: "/communaute", label: "label_community" },
  { href: "/activites", label: "label_activities" },
  { href: "/evenements", label: "label_events" },
  { href: "/actions", label: "label_achievements" },
  { href: "/rejoindre", label: "label_join" },
] as const satisfies ReadonlyArray<{ href: string; label: keyof LayoutHeader }>;

/** Menu links with their labels and label zones, shared by the header and the footer « Explorer » column. */
export const navLinksOf = (labels: LayoutHeader) =>
  navItems.map((item) => ({ href: item.href, label: labels[item.label], key: `layout.header.${item.label}` as const }));
