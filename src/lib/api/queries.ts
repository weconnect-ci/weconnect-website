/**
 * Content reads of ARCHITECTURE §6.3, with the same names and return types as the temporary
 * `src/lib/content-source.ts`. F4 switches the pages from content-source to this module; until
 * then nothing imports it (the site keeps its static content, parity 23/23).
 *
 * The OpenAPI schema has no paths yet (F1): these reads use `apiGet` with the hand-written types of
 * `src/lib/types`, which already follow the API field names. They move to `serverClient().GET(...)`
 * once the backend exports the paths (F3).
 */
import "server-only";
import { PAGE_TAGS } from "@/lib/edit/registry.gen";
import type {
  AchievementDetail,
  AchievementList,
  AchievementSummary,
  Category,
  EventDetail,
  EventSummary,
  PageData,
  PageKey,
  SiteData,
} from "@/lib/types";
import { ApiRequestError, apiGet } from "./server";

type Envelope<T, M = Record<string, unknown>> = { data: T; meta?: M };
type Pagination = { page: number; per_page: number; total: number; last_page: number };

/** Tags of a page from the registry (§7.2); `page:{page}` while the page is not in the registry yet. */
function pageTags(page: string): readonly string[] {
  return (PAGE_TAGS as Partial<Record<string, readonly string[]>>)[page] ?? [`page:${page}`];
}

/** A 404 becomes `null` (unpublished or unknown slug); any other error is thrown. */
async function orNull<T>(read: Promise<T>): Promise<T | null> {
  try {
    return await read;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) return null;
    throw error;
  }
}

/** `GET /site` */
export async function getSite(): Promise<SiteData> {
  const { data } = await apiGet<Envelope<SiteData, { registry_hash?: string }>>("/site", { tags: ["site"] });
  return data;
}

/** `GET /pages/{page}` */
export async function getPage<K extends PageKey>(page: K): Promise<PageData<K>> {
  const { data } = await apiGet<Envelope<Omit<PageData<K>, "key">>>(`/pages/${encodeURIComponent(page)}`, {
    tags: pageTags(page),
  });
  return { key: page, ...data };
}

/** `GET /events?scope=`, every page (48 per page at most). */
export async function getEvents({ scope }: { scope: "upcoming" | "past" | "all" }): Promise<EventSummary[]> {
  const events: EventSummary[] = [];
  for (let page = 1; ; page++) {
    const { data, meta } = await apiGet<Envelope<EventSummary[], { pagination?: Pagination }>>(
      `/events?scope=${scope}&per_page=48&page=${page}`,
      { tags: ["events"] },
    );
    events.push(...data);
    if (!meta?.pagination || page >= meta.pagination.last_page) return events;
  }
}

/** `GET /events/{slug}` */
export async function getEvent(slug: string): Promise<EventDetail | null> {
  const response = await orNull(
    apiGet<Envelope<EventDetail>>(`/events/${encodeURIComponent(slug)}`, { tags: ["events", `event:${slug}`] }),
  );
  return response?.data ?? null;
}

/** `GET /achievements`, most recent first, with `meta.categories`. */
export async function getAchievements(): Promise<AchievementList> {
  const { data, meta } = await apiGet<Envelope<AchievementSummary[], { categories?: Category[] }>>("/achievements", {
    tags: ["achievements"],
  });
  return { data, categories: meta?.categories ?? [] };
}

/** `GET /achievements/{slug}` */
export async function getAchievement(slug: string): Promise<AchievementDetail | null> {
  const response = await orNull(
    apiGet<Envelope<AchievementDetail>>(`/achievements/${encodeURIComponent(slug)}`, {
      tags: ["achievements", `achievement:${slug}`],
    }),
  );
  return response?.data ?? null;
}

/** `GET /sitemap` */
export async function getSitemap(): Promise<{ path: string; updated_at: string | null }[]> {
  const { data } = await apiGet<Envelope<{ path: string; updated_at: string | null }[]>>("/sitemap", {
    tags: ["sitemap"],
  });
  return data;
}
