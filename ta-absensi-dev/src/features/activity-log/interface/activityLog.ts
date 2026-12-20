export type ActivityType =
  | "Absensi Siswa"
  | "Notifikasi"
  | "Akun & Role"
  | "Jurnal Mengajar"
  | "Kehadiran Guru"
  | "Jadwal, Hari Libur & Kegiatan"
  | "Rekap & Export"
  | "Data Master"
  | "Migrasi Tahun Ajaran";

export type ActorAccountStatus = "active" | "deleted" | "archived" | "system";

export interface ActivityActor {
  id: string;
  name: string;
  initials: string;
  roleSnapshot: string;
  accountStatus: ActorAccountStatus;
}

export interface ActivityDiffItem {
  label: string;
  oldValue: string;
  newValue: string;
}

export interface ActivityDetailField {
  label: string;
  value: string;
}

export interface ActivityLogItem {
  id: string;
  timestampDisplay: string;
  timestampFullDisplay: string;
  isoDate: string; // YYYY-MM-DD for date filtering
  actor: ActivityActor;
  type: ActivityType;
  summary: string;
  diff?: ActivityDiffItem[];
  details?: ActivityDetailField[];
  detailErrorState?: "not_found" | "load_error";
}

export interface ActivityLogFilter {
  actorId: string; // "all" | "system" | user id
  actorSearch: string;
  type: "all" | ActivityType;
  dateFrom: string;
  dateTo: string;
}
