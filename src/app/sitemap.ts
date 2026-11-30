import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getSitemap } from "@/lib/api/queries";
import { siteConfig } from "@/lib/config";

/** Priority by kind of page; the paths and dates come from `GET /sitemap` (tags `sitemap`, `wc:all`). */
const fixedPriority: Record<string, number> = {
  "/": 1,
  "/a-propos": 0.8,
  "/communaute": 0.8,
  "/activites": 0.8,
  "/evenements": 0.9,
  "/actions": 0.8,
  "/rejoindre": 0.9,
};

const priorityOf = (path: string) =>
  fixedPriority[path] ?? (path.startsWith("/evenements/") ? 0.7 : path.startsWith("/actions/") ? 0.6 : 0.5);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Built at request time (ADR-03), from the tagged data cache.
  await connection();
  const entries = await getSitemap();
  return entries.map((entry) => ({
    url: `${siteConfig.url}${entry.path === "/" ? "" : entry.path}`,
    ...(entry.updated_at ? { lastModified: entry.updated_at } : {}),
    changeFrequency: "monthly",
    priority: priorityOf(entry.path),
  }));
}
