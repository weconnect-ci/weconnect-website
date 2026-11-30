import type { components } from "@/lib/api/schema";
import type { Category } from "./events";

type Schemas = components["schemas"];

/** `GET /achievements` and `GET /achievements/{slug}` (ARCHITECTURE §6.3): the « Actions » of the site. */
export type AchievementSummary = Schemas["AchievementResource"];

export type AchievementList = {
  data: AchievementSummary[];
  /** `meta.categories`: only the categories that have achievements, in their order. */
  categories: Category[];
};

export type AchievementDetail = Schemas["AchievementDetailResource"];
