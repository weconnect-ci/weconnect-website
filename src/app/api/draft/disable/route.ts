import { draftMode } from "next/headers";
import { handleDraftDisable } from "@/lib/edit/draft";

/** « Quitter » of the preview bar (ARCHITECTURE §8.3, step 6): draft mode off, cookie deleted. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handleDraftDisable(new URL(request.url), {
    disableDraftMode: async () => (await draftMode()).disable(),
  });
}
