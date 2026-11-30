import type { components } from "@/lib/api/schema";

/** `Media` object served by the API wherever an image is shown (ARCHITECTURE §6.1), from the OpenAPI schema. */
export type Media = components["schemas"]["Media"];

export type MediaVariant = components["schemas"]["MediaVariant"];
