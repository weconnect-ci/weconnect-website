"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteLogos } from "@/lib/types";

const SiteLogosContext = createContext<SiteLogos>({ logo: null, logo_on_dark: null });

/**
 * Hands the uploaded logos (ADR-22) to the page-transition curtain of `template.tsx`, which
 * cannot receive props from the layout. Renders no element.
 */
export function SiteLogosProvider({ value, children }: { value: SiteLogos; children: ReactNode }) {
  return <SiteLogosContext.Provider value={value}>{children}</SiteLogosContext.Provider>;
}

export const useSiteLogos = () => useContext(SiteLogosContext);
