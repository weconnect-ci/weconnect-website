/**
 * Icons a content editor can pick (`icons` of the registry, ARCHITECTURE §8.1).
 * Replaced by the `IconName` union of `registry.gen.ts` in F1.
 */
export const iconNames = [
  "shield",
  "code",
  "data",
  "compass",
  "calendar",
  "mentor",
  "spark",
  "book",
  "bridge",
  "chat",
  "link",
  "users",
  "door",
  "graduate",
] as const;

export type IconName = (typeof iconNames)[number];
