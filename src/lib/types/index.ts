/**
 * Content types read by the pages and passed to the components as props.
 * `Media` and `IconName` come from the generated contracts (`src/lib/api/schema.d.ts`,
 * `src/lib/edit/registry.gen.ts`). The others are still hand-written with the API field names:
 * they switch to `schema.d.ts` as soon as the backend exports the matching paths (F3).
 */
export type * from "./achievements";
export type * from "./collections";
export type * from "./events";
export type * from "./galleries";
export type * from "./media";
export type * from "./pages";
export type * from "./site";
export { iconNames, type IconName } from "./icons";
