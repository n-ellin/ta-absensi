export type Step = 0 | 1 | 2;
export type FileErrorKind = "format" | "size" | "empty" | "unreadable" | "header" | "server";

export interface FileError {
  kind: FileErrorKind;
  alert: string;
  detail: string;
}

export interface ScheduleRow {
  line: number;
  date: string;
  time: string;
  className: string;
  subject: string;
  teacher: string;
  reason: string;
}

export interface ValidationResult {
  valid: ScheduleRow[];
  skipped: ScheduleRow[];
  errors: ScheduleRow[];
  validatedAt: number;
}
