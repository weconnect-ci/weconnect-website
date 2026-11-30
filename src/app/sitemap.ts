import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";
import { getSitemap } from "@/lib/content-source";

/** Priority by kind of page; the paths come from the content source (`GET /sitemap`). */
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
  const entries = await getSitemap();
  return entries.map((entry) => ({
    url: `${siteConfig.url}${entry.path === "/" ? "" : entry.path}`,
    ...(entry.updated_at ? { lastModified: entry.updated_at } : {}),
    changeFrequency: "monthly",
    priority: priorityOf(entry.path),
  }));
}
