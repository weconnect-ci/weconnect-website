import { NextResponse, type NextRequest } from "next/server";
import { isPreviewRequest, securityHeaders } from "@/lib/edit/frame-policy";

/**
 * Frame policy and preview headers (ARCHITECTURE §8.5). Node runtime (stable since Next 15.5):
 * `WC_ADMIN_ORIGIN` is read at run time, not frozen in the build.
 * Next 16: the same file still works; renaming it `proxy.ts` (function `proxy`) is the only change.
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const preview = isPreviewRequest(request.cookies.getAll().map((cookie) => cookie.name));
  for (const [name, value] of Object.entries(securityHeaders(process.env.WC_ADMIN_ORIGIN, preview))) {
    response.headers.set(name, value);
  }
  return response;
}

export const config = {
  runtime: "nodejs",
  // Pages and route handlers; not the build assets nor the public files.
  matcher: ["/((?!_next/static|_next/image|icons/|images/|favicon).*)"],
};
