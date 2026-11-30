import { revalidateTag } from "next/cache";
import nextPackage from "next/package.json";
import { handleRevalidate, tagExpirer } from "@/lib/revalidate";

/**
 * On-demand regeneration called by the backend after a publication (ARCHITECTURE §7.3).
 * The logic lives in `@/lib/revalidate` (unit tested); this handler only wires Next.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const expire = tagExpirer(
  Number.parseInt(nextPackage.version, 10),
  revalidateTag as (tag: string, profile?: { expire: number }) => void,
);

export async function POST(request: Request) {
  return handleRevalidate(request, { secret: process.env.REVALIDATE_SECRET, revalidate: expire });
}
