/**
 * Content types read by the pages and passed to the components as props.
 * `Media`, `IconName`, events, achievements and galleries come from the generated contracts
 * (`src/lib/api/schema.d.ts`, `src/lib/edit/registry.gen.ts`). Site settings, sections and
 * collections are free maps in the OpenAPI schema: they are written here with the registry names.
 */
export type * from "./achievements";
export type * from "./collections";
export type * from "./events";
export type * from "./galleries";
export type * from "./media";
export type * from "./pages";
export type * from "./site";
export { iconNames, type IconName } from "./icons";
