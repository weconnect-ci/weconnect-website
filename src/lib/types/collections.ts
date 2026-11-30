import type { IconName } from "./icons";
import type { Media } from "./media";

/**
 * Collection items embedded in `GET /pages/{page}` (`collections{}`, annexe A.11).
 * Every item exposes its numeric id: the edit mode needs it for its keys (`specialties#3.title`).
 */
export type Specialty = {
  id: number;
  slug: string;
  title: string;
  icon: IconName;
  /** Exactly three short words, shown as chips. */
  keywords: string[];
  description: string;
  long_description: string;
  focus: string[];
  image: Media | null;
};

export type Activity = {
  id: number;
  slug: string;
  title: string;
  short_title: string;
  icon: IconName;
  description: string;
  points: string[];
  image: Media | null;
};

export type StoryStep = { id: number; title: string; text: string };

export type MissionItem = { id: number; icon: IconName; title: string; text: string };

export type ValueItem = { id: number; title: string; text: string };

export type MentorshipStep = { id: number; title: string; text: string };

export type JoinProfile = { id: number; key: string; icon: IconName; title: string; text: string };

export type FaqPlacement = "rejoindre" | "general" | "billetterie" | "cotisation";

export type Faq = { id: number; question: string; answer: string; placement: FaqPlacement };

export type MarqueeItem = { id: number; text: string };
