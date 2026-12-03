/**
 * Server-side API client (ARCHITECTURE §6.2, §6.3, §7.1, §8.3). Never imported by the browser.
 *
 * - Every read carries `Authorization: Bearer WC_API_TOKEN` (server token, never `NEXT_PUBLIC_*`).
 * - Outside draft mode, reads go through the Next data cache: `force-cache`, the tags of the read
 *   plus `wc:all`, and a 3 600 s safety net. Laravel invalidates the tags after a publication.
 * - In draft mode, reads are `no-store` and carry `X-WC-Preview` with the `wc_preview` cookie.
 *   When Laravel refuses the token (401 `preview_expired`, or 403 once the permission is gone),
 *   the read is replayed without it (published content) and the request is marked « expired »:
 *   the layout then shows « Aperçu expiré » and the editor bridge tells the admin (§8.3, step 5).
 * - No read happens during `next build` (ADR-03): pages call these functions at request time.
 *
 * This is the only file that may change between Next 15.5 and Next 16 (§7.1).
 */
import "server-only";
import createClient from "openapi-fetch";
import { cookies, draftMode } from "next/headers";
import { cache } from "react";
import { PREVIEW_COOKIE } from "@/lib/edit/preview-token";
import type { components, paths } from "./schema";

export type ApiError = components["schemas"]["ApiError"];

const ALL_TAG = "wc:all";
const REVALIDATE_SECONDS = 3600;
const PREVIEW_HEADER = "X-WC-Preview";
const TIMEOUT_MS = 10_000;

/** API error (format `ApiError` of §6.1), with its HTTP status. */
export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiError | null,
    readonly path: string,
  ) {
    super(`API ${status} on ${path}${body ? ` (${body.code})` : ""}`);
    this.name = "ApiRequestError";
  }

  get code(): ApiError["code"] | null {
    return this.body?.code ?? null;
  }
}

function config(): { baseUrl: string; token: string } {
  const baseUrl = process.env.WC_API_URL;
  const token = process.env.WC_API_TOKEN;
  if (!baseUrl || !token) {
    throw new Error("WC_API_URL and WC_API_TOKEN must be set (see .env.example).");
  }
  return { baseUrl: baseUrl.replace(/\/+$/, ""), token };
}

/** Preview state of the current server request (one object per request, React `cache`). */
const requestPreview = cache((): { refused: boolean } => ({ refused: false }));

/** Draft mode and preview token of the current request. */
async function draft(): Promise<{ enabled: boolean; token: string | null }> {
  if (!(await draftMode()).isEnabled) return { enabled: false, token: null };
  return { enabled: true, token: (await cookies()).get(PREVIEW_COOKIE)?.value ?? null };
}

/**
 * `off` outside draft mode; `active` while the API accepts the preview token; `expired` when the
 * API refused it during this request, or when the cookie is gone (its `Max-Age` is the token
 * lifetime). Read it after the API reads of the request.
 */
export async function previewStatus(): Promise<"off" | "active" | "expired"> {
  const { enabled, token } = await draft();
  if (!enabled) return "off";
  return token && !requestPreview().refused ? "active" : "expired";
}

type Read = { headers: Record<string, string>; init: RequestInit };

/** Headers and cache options of one read (§7.1 strategy). */
async function prepareRead(tags: readonly string[]): Promise<Read> {
  const { token } = config();
  const headers: Record<string, string> = { Accept: "application/json", Authorization: `Bearer ${token}` };
  const preview = await draft();

  if (preview.enabled) {
    if (preview.token && !requestPreview().refused) headers[PREVIEW_HEADER] = preview.token;
    return { headers, init: { cache: "no-store" } };
  }

  return {
    headers,
    init: { cache: "force-cache", next: { tags: [...new Set([...tags, ALL_TAG])], revalidate: REVALIDATE_SECONDS } },
  };
}

async function errorBody(response: Response): Promise<ApiError | null> {
  try {
    const body: unknown = await response.clone().json();
    return body && typeof body === "object" && "code" in body ? (body as ApiError) : null;
  } catch {
    return null;
  }
}

/** A preview read refused because of the token: expired (401) or permission withdrawn (403). */
async function isRefusedPreview(response: Response) {
  if (response.status !== 401 && response.status !== 403) return false;
  const code = (await errorBody(response))?.code;
  return code === "preview_expired" || code === "forbidden";
}

/** One read, replayed without the preview token if Laravel refuses it. */
async function send(request: Request, init: RequestInit): Promise<Response> {
  const response = await fetch(request.clone(), { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!request.headers.has(PREVIEW_HEADER) || !(await isRefusedPreview(response))) return response;

  requestPreview().refused = true;
  const headers = new Headers(request.headers);
  headers.delete(PREVIEW_HEADER);
  return fetch(new Request(request, { headers }), { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
}

/**
 * `GET {WC_API_URL}{path}`, returning the parsed JSON body (`{ data, meta }`).
 * Throws `ApiRequestError` on an error status.
 */
export async function apiGet<T>(path: string, { tags }: { tags: readonly string[] }): Promise<T> {
  const { baseUrl } = config();
  const { headers, init } = await prepareRead(tags);
  const response = await send(new Request(`${baseUrl}${path}`, { headers }), init);

  if (!response.ok) {
    throw new ApiRequestError(response.status, await errorBody(response), path);
  }

  return (await response.json()) as T;
}

/**
 * Typed client generated from the OpenAPI schema (openapi-fetch, ADR-07), with the same token,
 * cache tags and preview handling as `apiGet`.
 */
export async function serverClient({ tags }: { tags: readonly string[] }) {
  const { baseUrl } = config();
  const { headers, init } = await prepareRead(tags);

  return createClient<paths>({
    baseUrl,
    headers,
    fetch: (request: Request) => send(request, init),
  });
}
