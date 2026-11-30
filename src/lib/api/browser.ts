/**
 * Browser API client for the endpoints the visitor calls directly (ARCHITECTURE §6.4):
 * availability, registrations, membership applications, dues, payment status.
 *
 * No secret here: these endpoints are protected by CORS and rate limits, not by a token. The base
 * URL is WC_PUBLIC_API_URL, read at runtime by a server component and passed down as a prop, so the
 * same Docker image works for every environment.
 */
import createClient from "openapi-fetch";
import type { components, paths } from "./schema";

export type ApiError = components["schemas"]["ApiError"];

/** Outcome of a browser call, ready for the form states of §21 rule 11. */
export type BrowserResult<T> =
  | { ok: true; status: number; data: T }
  | {
      ok: false;
      /** 0 when the network failed or the request timed out. */
      status: number;
      /** `{ message, code, errors? }`; `errors` only on 422. */
      error: ApiError | null;
      /** Seconds to wait, from `Retry-After`, on 429. */
      retryAfter: number | null;
    };

const TIMEOUT_MS = 20_000;

const trimBase = (baseUrl: string) => baseUrl.replace(/\/+$/, "");

/** Typed client generated from the OpenAPI schema (openapi-fetch). Credentials are never sent. */
export function createBrowserClient(baseUrl: string) {
  return createClient<paths>({
    baseUrl: trimBase(baseUrl),
    credentials: "omit",
    headers: { Accept: "application/json" },
  });
}

/** `Retry-After` in seconds (an HTTP date is converted too). */
export function retryAfterSeconds(header: string | null): number | null {
  if (!header) return null;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return Math.max(0, Math.ceil(seconds));
  const date = Date.parse(header);
  return Number.isNaN(date) ? null : Math.max(0, Math.ceil((date - Date.now()) / 1000));
}

/**
 * Request for the endpoints of §6.4, with the error contract of §6.1. JSON body (`json`) or
 * multipart body (`form`, for the photo of a registration); never both.
 */
export async function browserRequest<T>(
  baseUrl: string,
  path: string,
  options: { method?: "GET" | "POST"; json?: unknown; form?: FormData; signal?: AbortSignal } = {},
): Promise<BrowserResult<T>> {
  const headers: Record<string, string> = { Accept: "application/json" };
  let body: BodyInit | undefined;

  if (options.form) {
    body = options.form;
  } else if (options.json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.json);
  }

  let response: Response;
  try {
    response = await fetch(`${trimBase(baseUrl)}${path}`, {
      method: options.method ?? (body ? "POST" : "GET"),
      headers,
      body,
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      signal: options.signal ?? AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return { ok: false, status: 0, error: null, retryAfter: null };
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (response.ok) {
    return { ok: true, status: response.status, data: payload as T };
  }

  const error = payload && typeof payload === "object" && "code" in payload ? (payload as ApiError) : null;
  return { ok: false, status: response.status, error, retryAfter: retryAfterSeconds(response.headers.get("Retry-After")) };
}
