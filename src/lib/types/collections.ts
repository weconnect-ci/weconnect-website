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

export type Partner = { id: number; name: string; logo: Media | null; url: string | null; description: string | null };

/** Published only with the person's consent (the API never serves the linked member nor the date). */
export type Testimonial = { id: number; author_name: string; author_role: string | null; quote: string; photo: Media | null };

/** Cohorts of a specialty (forms of F6 and F9). */
export type Cohort = { id: number; specialty_id: number; number: number; name: string; year: string | null };

/** `GET /board` and the `board` relation (§11.10): never an e-mail, a phone number or a note. */
export type BoardMember = {
  first_name: string;
  last_name: string;
  position: { name: string };
  photo: Media | null;
  job_title: string | null;
  company: string | null;
  linkedin_url: string | null;
  specialty: { title: string } | null;
  cohort: { name: string } | null;
};
