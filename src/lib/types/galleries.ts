import type { components } from "@/lib/api/schema";

type Schemas = components["schemas"];

/** `GET /galleries` and `GET /galleries/{slug}` (ARCHITECTURE §6.3), from the OpenAPI schema. */
export type GallerySummary = Schemas["GalleryResource"];

export type GalleryDetail = Schemas["GalleryDetailResource"];

export type GalleryItem = GalleryDetail["items"][number];

/** `GET /free-pages/{slug}`: a free page (`/[slug]`), its content is sanitised HTML (§11.4). */
export type FreePage = Schemas["FreePageResource"];
