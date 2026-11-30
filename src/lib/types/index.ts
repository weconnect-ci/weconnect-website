/**
 * Content types read by the pages and passed to the components as props.
 * Hand-written for wave 1; F1 replaces them with `src/lib/api/schema.d.ts` (OpenAPI) and
 * `registry.gen.ts`, keeping the same field names.
 */
export type * from "./achievements";
export type * from "./collections";
export type * from "./events";
export type * from "./galleries";
export type * from "./media";
export type * from "./pages";
export type * from "./site";
export { iconNames, type IconName } from "./icons";
