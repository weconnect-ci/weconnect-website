import "server-only";
import { cookies } from "next/headers";
import { previewStatus } from "@/lib/api/server";
import { adminOrigin } from "./frame-policy";
import { PREVIEW_COOKIE, verifyPreviewToken } from "./preview-token";
import { REGISTRY_HASH } from "./registry.gen";

/** What the editor bridge needs, read on the server and passed to `EditProvider` (§8.4). */
export type EditSession = {
  /** `expired`: the token is gone or refused by the API; the published content is shown. */
  status: "active" | "expired";
  scope: "edit" | "preview";
  /** `ch` of the token; `null` when no authentic token is left. */
  channel: string | null;
  /** `exp` of the token (Unix seconds). */
  expiresAt: number | null;
  /** WC_ADMIN_ORIGIN and WC_MEDIA_ORIGIN, read at run time. */
  adminOrigin: string | null;
  mediaOrigin: string | null;
  /** Registry the site was built with: the admin compares it with its own (§6.7). */
  registryHash: string;
};

/**
 * Session of the editor, or `null` outside draft mode. Call it after the API reads of the
 * request: their answer tells whether Laravel still accepts the token.
 */
export async function editSession(): Promise<EditSession | null> {
  const status = await previewStatus();
  if (status === "off") return null;

  const token = (await cookies()).get(PREVIEW_COOKIE)?.value ?? "";
  const check = await verifyPreviewToken(token, process.env.PREVIEW_TOKEN_SECRET);
  const claims = check.ok || check.reason === "expired" ? check.claims : null;

  return {
    status: check.ok && status === "active" ? "active" : "expired",
    scope: claims?.scope ?? "preview",
    channel: claims?.ch ?? null,
    expiresAt: claims?.exp ?? null,
    adminOrigin: adminOrigin(process.env.WC_ADMIN_ORIGIN),
    mediaOrigin: adminOrigin(process.env.WC_MEDIA_ORIGIN),
    registryHash: REGISTRY_HASH,
  };
}
