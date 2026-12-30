import {
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  Flag,
  GraduationCap,
  Repeat,
  Settings,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ActivityType, ActorAccountStatus } from "../interface/activityLog";

interface BadgeMeta {
  icon?: LucideIcon;
  bg: string;
  border: string;
  color: string;
}

const TYPE_META: Record<ActivityType, BadgeMeta> = {
  "Absensi Siswa": { icon: ClipboardCheck, bg: "#e2f1ec", border: "#b9dacd", color: "#1f5a47" },
  Notifikasi: { icon: Bell, bg: "#ebe7f8", border: "#cfc6ee", color: "#43357f" },
  "Akun & Role": { icon: Users, bg: "#efe6f2", border: "#d9c6e0", color: "#4a2d5c" },
  "Jurnal Mengajar": { icon: BookOpen, bg: "#f7eeda", border: "#e6d3a0", color: "#6b4e0f" },
  "Kehadiran Guru": { icon: UserCheck, bg: "#eef1dc", border: "#d4dba9", color: "#4b5518" },
  "Jadwal, Hari Libur & Kegiatan": { icon: CalendarDays, bg: "#e3f0f5", border: "#bcdce8", color: "#1e4f63" },
  "Rekap & Export": { icon: FileSpreadsheet, bg: "#ede6e0", border: "#d3c5b9", color: "#5a4636" },
  "Absensi Kegiatan Sekolah": { icon: Flag, bg: "#f8e9dc", border: "#ebc9a8", color: "#7a3f10" },
  "Kelas & Wali Kelas": { icon: GraduationCap, bg: "#f7e5e3", border: "#e6c0bc", color: "#8a332b" },
  "Data Master": { icon: Database, bg: "#e6e9f4", border: "#c5cce6", color: "#2f3a6b" },
  "Migrasi Tahun Ajaran": { icon: Repeat, bg: "#f6e3ee", border: "#e6bdd6", color: "#7e2a5b" },
};

const ROLE_META: Record<string, Omit<BadgeMeta, "icon">> = {
  "Guru Mapel + Wali Kelas": { bg: "#d1c7d1", border: "#b1a8b2", color: "#282333" },
  Sistem: { bg: "#f3f1f5", border: "#d1c7d1", color: "#514857" },
  Admin: { bg: "#e8e3e8", border: "#d1c7d1", color: "#514857" },
  "Guru Mapel": { bg: "#e8e3e8", border: "#d1c7d1", color: "#514857" },
  "Waka Kurikulum": { bg: "#e8e3e8", border: "#d1c7d1", color: "#514857" },
  "Siswa Inti": { bg: "#ffffff", border: "#b1a8b2", color: "#514857" },
};

const NEUTRAL_ROLE: Omit<BadgeMeta, "icon"> = {
  bg: "#e8e3e8",
  border: "#d1c7d1",
  color: "#514857",
};

export function ActivityTypeBadge({ type }: { type: ActivityType }) {
  const meta: BadgeMeta = TYPE_META[type] ?? NEUTRAL_ROLE;
  const Icon = meta.icon;
  return (
    <span
      className="al-pill"
      style={{ backgroundColor: meta.bg, borderColor: meta.border, color: meta.color }}
    >
      {Icon && <Icon />}
      {type}
    </span>
  );
}

export function ActorRoleBadge({
  status,
  role,
}: {
  status: ActorAccountStatus;
  role: string;
}) {
  const label = status === "system" ? "Sistem" : role;
  const meta = ROLE_META[label] ?? NEUTRAL_ROLE;
  return (
    <span
      className="al-pill al-pill--role"
      style={{ backgroundColor: meta.bg, borderColor: meta.border, color: meta.color }}
    >
      {status === "system" && <Settings />}
      {label}
    </span>
  );
}
