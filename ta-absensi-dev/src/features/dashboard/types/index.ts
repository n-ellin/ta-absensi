import type { LucideIcon } from "lucide-react";
import type { Role } from "@/core/dummy/session";

export type StaffRole = Extract<
  Role,
  "admin" | "waka_kurikulum" | "waka_kesiswaan"
>;
export type Tone = "blue" | "green" | "amber" | "red" | "neutral";
export type Shortcut = {
  label: string;
  hint: string;
  icon: LucideIcon;
  to?: string;
};
export type Lesson = {
  time: string;
  subject: string;
  detail: string;
  status: string;
  tone: Tone;
};
export type CardKey =
  | "students"
  | "teachers"
  | "activities"
  | "schedule"
  | "teaching"
  | "review"
  | "journal"
  | "requests"
  | "events";
export type DashboardState = {
  mode: string;
  className?: string;
  date: string;
  loading: boolean;
  holiday: boolean;
  empty: boolean;
  failed: (key: CardKey) => boolean;
  retry: (key: CardKey) => void;
};
