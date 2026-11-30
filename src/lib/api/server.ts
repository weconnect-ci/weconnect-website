/**
 * Server-side API client (ARCHITECTURE §6.2, §6.3, §7.1, §8.3). Never imported by the browser.
 *
 * - Every read carries `Authorization: Bearer WC_API_TOKEN` (server token, never `NEXT_PUBLIC_*`).
 * - Outside draft mode, reads go through the Next data cache: `force-cache`, the tags of the read
 *   plus `wc:all`, and a 3 600 s safety net. Laravel invalidates the tags after a publication.
 * - In draft mode, reads are `no-store` and carry `X-WC-Preview` with the `wc_preview` cookie.
 * - No read happens during `next build` (ADR-03): pages call these functions at request time.
 *
 * This is the only file that may change between Next 15.5 and Next 16 (§7.1).
 */
import "server-only";
import createClient from "openapi-fetch";
import { cookies, draftMode } from "next/headers";
import type { components, paths } from "./schema";

export type ApiError = components["schemas"]["ApiError"];

const ALL_TAG = "wc:all";
const REVALIDATE_SECONDS = 3600;
const PREVIEW_COOKIE = "wc_preview";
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

/** Preview JWT of the `wc_preview` cookie, only while Next draft mode is enabled. */
async function previewToken(): Promise<string | null> {
  if (!(await draftMode()).isEnabled) return null;
  return (await cookies()).get(PREVIEW_COOKIE)?.value ?? null;
}

type Read = { headers: Record<string, string>; init: RequestInit };

/** Headers and cache options of one read (§7.1 strategy). */
async function prepareRead(tags: readonly string[]): Promise<Read> {
  const { token } = config();
  const headers: Record<string, string> = { Accept: "application/json", Authorization: `Bearer ${token}` };
  const preview = await previewToken();

  if (preview) {
    headers["X-WC-Preview"] = preview;
    return { headers, init: { cache: "no-store" } };
  }

  return {
    headers,
    init: { cache: "force-cache", next: { tags: [...new Set([...tags, ALL_TAG])], revalidate: REVALIDATE_SECONDS } },
  };
}

async function errorBody(response: Response): Promise<ApiError | null> {
  try {
    const body: unknown = await response.json();
    return body && typeof body === "object" && "code" in body ? (body as ApiError) : null;
  } catch {
    return null;
  }
}

/**
 * `GET {WC_API_URL}{path}`, returning the parsed JSON body (`{ data, meta }`).
 * Throws `ApiRequestError` on an error status.
 */
export async function apiGet<T>(path: string, { tags }: { tags: readonly string[] }): Promise<T> {
  const { baseUrl } = config();
  const { headers, init } = await prepareRead(tags);
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers, signal: AbortSignal.timeout(TIMEOUT_MS) });

  if (!response.ok) {
    throw new ApiRequestError(response.status, await errorBody(response), path);
  }

  return (await response.json()) as T;
}

/**
 * Typed client generated from the OpenAPI schema (openapi-fetch, ADR-07), with the same token,
 * cache tags and preview handling as `apiGet`. Used as soon as the backend exports the paths.
 */
export async function serverClient({ tags }: { tags: readonly string[] }) {
  const { baseUrl } = config();
  const { headers, init } = await prepareRead(tags);

  return createClient<paths>({
    baseUrl,
    headers,
    fetch: (request: Request) => fetch(request, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }),
  });
}
