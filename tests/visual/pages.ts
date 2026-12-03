/**
 * Routes covered by the visual parity check. Detail pages use the slugs of the content
 * published today; the seeders keep them (annexe B), so the same list serves F4.
 */
export type VisualPage = { name: string; path: string; status?: number };

export const visualPages: VisualPage[] = [
  { name: "accueil", path: "/" },
  { name: "a-propos", path: "/a-propos" },
  { name: "communaute", path: "/communaute" },
  { name: "activites", path: "/activites" },
  { name: "evenements", path: "/evenements" },
  { name: "evenement-remise-des-echarpes", path: "/evenements/remise-des-echarpes-promotion-wecode" },
  { name: "evenement-graduation-data-ia", path: "/evenements/graduation-data-ia-wecode" },
  { name: "actions", path: "/actions" },
  { name: "action-naissance-de-we-connect", path: "/actions/naissance-de-we-connect" },
  { name: "rejoindre", path: "/rejoindre" },
  { name: "404", path: "/page-introuvable", status: 404 },
];
