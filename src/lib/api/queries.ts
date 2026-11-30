/**
 * Content reads of ARCHITECTURE §6.3, called by the pages and the layout at request time
 * (ADR-03: never during `next build`). Each read goes through the typed client of `server.ts`
 * (`openapi-fetch` on the OpenAPI schema) with the cache tags of §7.2: Laravel invalidates them
 * after a publication, and `wc:all` is added to every read.
 *
 * Site settings, sections and collections are free maps in the OpenAPI schema: their precise
 * types come from the registry, written in `src/lib/types`.
 */
import "server-only";
import { PAGE_TAGS } from "@/lib/edit/registry.gen";
import type {
  AchievementDetail,
  AchievementList,
  Category,
  EventDetail,
  EventSummary,
  FreePage,
  GalleryDetail,
  GallerySummary,
  PageData,
  PageKey,
  SiteData,
} from "@/lib/types";
import { ApiRequestError, apiGet, serverClient, type ApiError } from "./server";

type Pagination = { page: number; per_page: number; total: number; last_page: number };

/** Result of an `openapi-fetch` call. */
type Fetched<T> = { data?: T; error?: unknown; response: Response };

/** Tags of a page from the registry (§7.2), `page:{page}` for a key missing from it. */
function pageTags(page: string): readonly string[] {
  return (PAGE_TAGS as Partial<Record<string, readonly string[]>>)[page] ?? [`page:${page}`];
}

/** The body of a successful response, or an `ApiRequestError` with the `ApiError` body. */
function bodyOf<T>({ data, error, response }: Fetched<T>, path: string): T {
  if (response.ok && data !== undefined) return data;
  const body = error && typeof error === "object" && "code" in error ? (error as ApiError) : null;
  throw new ApiRequestError(response.status, body, path);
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
  const client = await serverClient({ tags: ["site"] });
  const { data } = bodyOf(await client.GET("/site"), "/site");
  return data as unknown as SiteData;
}

type PreviewMeta = { preview?: { draft_only?: string[] } };

/** `GET /pages/{page}` */
export async function getPage<K extends PageKey>(page: K): Promise<PageData<K>> {
  const client = await serverClient({ tags: pageTags(page) });
  const body = bodyOf(await client.GET("/pages/{page}", { params: { path: { page } } }), `/pages/${page}`);
  const draftOnly = ((body as { meta?: PreviewMeta }).meta?.preview?.draft_only ?? []).filter((key) => typeof key === "string");
  return { ...(body.data as unknown as Omit<PageData<K>, "key">), key: page, ...(draftOnly.length ? { draftOnly } : {}) };
}

/** `GET /preview/session` (preview only): who previews which changeset; `null` outside a working preview. */
export async function getPreviewSession(): Promise<{ user: { name: string }; scope: string; changeset: { id: number; changes_count: number } } | null> {
  try {
    const { data } = await apiGet<{ data: { user: { name: string }; scope: string; changeset: { id: number; changes_count: number } } }>(
      "/preview/session",
      { tags: [] },
    );
    return data ?? null;
  } catch {
    return null;
  }
}

/** `GET /events?scope=`, every page (48 per page at most). */
export async function getEvents({ scope }: { scope: "upcoming" | "past" | "all" }): Promise<EventSummary[]> {
  const client = await serverClient({ tags: ["events"] });
  const events: EventSummary[] = [];
  for (let page = 1; ; page++) {
    const { data, meta } = bodyOf(
      await client.GET("/events", { params: { query: { scope, per_page: 48, page } } }),
      "/events",
    );
    events.push(...data);
    const pagination = (meta as { pagination?: Pagination } | undefined)?.pagination;
    if (!pagination || page >= pagination.last_page) return events;
  }
}

/** `GET /events/{slug}` */
export async function getEvent(slug: string): Promise<EventDetail | null> {
  const client = await serverClient({ tags: ["events", `event:${slug}`] });
  const response = await orNull(
    client.GET("/events/{slug}", { params: { path: { slug } } }).then((r) => bodyOf(r, `/events/${slug}`)),
  );
  return response?.data ?? null;
}

/** `GET /achievements`, most recent first, with `meta.categories`. */
export async function getAchievements(): Promise<AchievementList> {
  const client = await serverClient({ tags: ["achievements"] });
  const data: AchievementList["data"] = [];
  let categories: Category[] = [];
  for (let page = 1; ; page++) {
    const body = bodyOf(
      await client.GET("/achievements", { params: { query: { per_page: 48, page } } }),
      "/achievements",
    );
    data.push(...body.data);
    // The OpenAPI schema types `meta.categories` as a string; the API serves `{ name, slug }[]`.
    const meta = body.meta as unknown as { categories?: Category[]; pagination?: Pagination };
    if (page === 1) categories = meta.categories ?? [];
    if (!meta.pagination || page >= meta.pagination.last_page) return { data, categories };
  }
}

/** `GET /achievements/{slug}` */
export async function getAchievement(slug: string): Promise<AchievementDetail | null> {
  const client = await serverClient({ tags: ["achievements", `achievement:${slug}`] });
  const response = await orNull(
    client
      .GET("/achievements/{slug}", { params: { path: { slug } } })
      .then((r) => bodyOf(r, `/achievements/${slug}`)),
  );
  return response?.data ?? null;
}

/** `GET /sitemap` */
export async function getSitemap(): Promise<{ path: string; updated_at: string | null }[]> {
  const client = await serverClient({ tags: ["sitemap"] });
  return bodyOf(await client.GET("/sitemap"), "/sitemap").data;
}

/** `GET /galleries`, most recent first, every page. */
export async function getGalleries(): Promise<GallerySummary[]> {
  const client = await serverClient({ tags: ["galleries"] });
  const galleries: GallerySummary[] = [];
  for (let page = 1; ; page++) {
    const { data, meta } = bodyOf(await client.GET("/galleries", { params: { query: { page } } }), "/galleries");
    galleries.push(...data);
    const pagination = (meta as { pagination?: Pagination } | undefined)?.pagination;
    if (!pagination || page >= pagination.last_page) return galleries;
  }
}

/** `GET /galleries/{slug}` */
export async function getGallery(slug: string): Promise<GalleryDetail | null> {
  const client = await serverClient({ tags: ["galleries", `gallery:${slug}`] });
  const response = await orNull(
    client.GET("/galleries/{slug}", { params: { path: { slug } } }).then((r) => bodyOf(r, `/galleries/${slug}`)),
  );
  return response?.data ?? null;
}

/** `GET /free-pages/{slug}` (§13 step 6). */
export async function getFreePage(slug: string): Promise<FreePage | null> {
  const client = await serverClient({ tags: [`free-page:${slug}`] });
  const response = await orNull(
    client.GET("/free-pages/{slug}", { params: { path: { slug } } }).then((r) => bodyOf(r, `/free-pages/${slug}`)),
  );
  return response?.data ?? null;
}
