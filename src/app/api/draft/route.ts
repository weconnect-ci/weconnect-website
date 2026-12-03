import { draftMode } from "next/headers";
import { handleDraft } from "@/lib/edit/draft";

/**
 * Entry of the editor frame (ARCHITECTURE §8.3): the admin loads `/api/draft?token=…&path=…`.
 * The logic lives in `@/lib/edit/draft` (unit tested); this handler only wires Next.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handleDraft(new URL(request.url), {
    secret: process.env.PREVIEW_TOKEN_SECRET,
    enableDraftMode: async () => (await draftMode()).enable(),
  });
}
