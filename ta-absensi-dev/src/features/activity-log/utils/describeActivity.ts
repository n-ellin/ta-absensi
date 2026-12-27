import { ROLE_LABEL } from "@/core/session";
import type { ActivityDetailField, ActivityDiffItem } from "../interface/activityLog";

export type Payload = Record<string, unknown>;

const EVENTS: Record<string, string> = {
  ACCOUNT_CREATED: "Menambahkan akun", ACCOUNT_UPDATED: "Mengubah akun",
  ACCOUNT_DEACTIVATED: "Menonaktifkan akun", ACCOUNT_ACTIVATED: "Mengaktifkan akun",
  ACCOUNT_DELETED: "Menghapus akun", ACCOUNT_ARCHIVED: "Mengarsipkan akun",
  ROLE_ASSIGNED: "Menambahkan peran", ROLE_REVOKED: "Mencabut peran",
  ACADEMIC_YEAR_CREATED: "Menambahkan tahun ajaran", ACADEMIC_YEAR_UPDATED: "Mengubah tahun ajaran",
  ACADEMIC_YEAR_DELETED: "Menghapus tahun ajaran", ACADEMIC_YEAR_MIGRATED: "Menjalankan migrasi tahun ajaran",
  SUBJECT_CREATED: "Menambahkan mata pelajaran", SUBJECT_UPDATED: "Mengubah mata pelajaran", SUBJECT_DELETED: "Menghapus mata pelajaran",
  CLASS_CREATED: "Menambahkan kelas", CLASS_UPDATED: "Mengubah data kelas", CLASS_DELETED: "Menghapus kelas",
  TEACHER_CREATED: "Menambahkan guru", TEACHER_UPDATED: "Mengubah data guru", STUDENT_UPDATED: "Mengubah data siswa",
  STUDENT_DEACTIVATED_NO_CLASS: "Menonaktifkan akun siswa tanpa kelas", STUDENT_ARCHIVED: "Mengarsipkan akun lulusan",
  SCHEDULE_IMPORTED: "Mengimpor jadwal", SCHEDULE_UPDATED: "Mengubah jadwal", SCHEDULE_DELETED: "Menghapus jadwal",
  SCHEDULE_CONVERTED_TO_ACTIVITY: "Mengubah jadwal menjadi kegiatan", SCHEDULE_REVERTED_TO_LESSON: "Mengembalikan kegiatan menjadi jadwal pelajaran",
  SCHEDULE_BULK_DELETED: "Menghapus banyak jadwal", SCHEDULE_TEMPLATE_IMPORTED: "Mengimpor pola jadwal",
  SCHEDULE_TEMPLATE_CREATED: "Menambahkan pola jadwal", SCHEDULE_TEMPLATE_UPDATED: "Mengubah pola jadwal", SCHEDULE_TEMPLATE_DELETED: "Menghapus pola jadwal",
  SCHOOL_HOLIDAY_CREATED: "Menambahkan hari libur", SCHOOL_HOLIDAY_UPDATED: "Mengubah hari libur",
  SCHOOL_HOLIDAY_DELETED: "Menghapus hari libur", SCHOOL_HOLIDAY_SYNCED: "Menyinkronkan hari libur nasional",
  SCHOOL_ACTIVITY_CREATED: "Menambahkan kegiatan sekolah", SCHOOL_ACTIVITY_DELETED: "Menghapus kegiatan sekolah",
  ATTENDANCE_RECORDED: "Mencatat absensi siswa", ATTENDANCE_UPDATED: "Mengoreksi absensi siswa", ATTENDANCE_EXPORTED: "Mengekspor rekap absensi siswa",
  LEAVE_REQUEST_SUBMITTED: "Mengirim pengajuan", LEAVE_REQUEST_APPROVED: "Menyetujui pengajuan", LEAVE_REQUEST_REJECTED: "Menolak pengajuan",
  DISPENSATION_SUBMITTED: "Mengajukan dispensasi", DISPENSATION_APPROVED: "Menyetujui dispensasi", DISPENSATION_REJECTED: "Menolak dispensasi",
  PERMISSION_LETTER_UPLOADED: "Mengunggah surat izin", ALPHA_WARNING_TRIGGERED: "Memicu peringatan Alpha",
  TEACHER_QR_GENERATED: "Membuat kode QR kehadiran guru", TEACHER_ATTENDANCE_CONFIRMED: "Mengonfirmasi kehadiran mengajar",
  TEACHER_ATTENDANCE_MARKED_ABSENT: "Mencatat guru tidak hadir", TEACHER_ATTENDANCE_ANNOTATED: "Mengubah keterangan kehadiran guru",
  TEACHER_ATTENDANCE_CORRECTED: "Mengoreksi kehadiran guru", TEACHER_ATTENDANCE_EXPORTED: "Mengekspor rekap kehadiran guru",
  JOURNAL_CREATED: "Mengisi jurnal mengajar", JOURNAL_FILLED: "Mengisi jurnal mengajar", JOURNAL_UPDATED: "Mengubah jurnal mengajar",
  JOURNAL_CORRECTED: "Mengoreksi jurnal mengajar", JOURNAL_ADMIN_FILLED: "Mengisikan jurnal mengajar untuk guru",
  JOURNAL_EXPORTED: "Mengekspor jurnal mengajar", JOURNAL_REMINDER_TRIGGERED: "Memicu pengingat jurnal mengajar",
  ACTIVITY_ATTENDANCE_FILLED: "Mencatat absensi kegiatan sekolah", ACTIVITY_ATTENDANCE_UPDATED: "Mengubah absensi kegiatan sekolah",
  ACTIVITY_ATTENDANCE_AUTO_FILLED: "Mengisi otomatis absensi kegiatan dari pengajuan", ACTIVITY_ATTENDANCE_CORRECTED: "Mengoreksi absensi kegiatan sekolah",
  ACTIVITY_ATTENDANCE_EXPORTED: "Mengekspor rekap absensi kegiatan",
  WALI_KELAS_ASSIGNED: "Menetapkan wali kelas", WALI_KELAS_CHANGED: "Mengganti wali kelas", WALI_KELAS_REMOVED: "Mencabut wali kelas",
  STUDENT_INVITED_TO_CLASS: "Memasukkan siswa ke kelas", SISWA_INTI_ASSIGNED: "Menetapkan Siswa Inti", SISWA_INTI_REVOKED: "Mencabut Siswa Inti",
  REPORT_EXPORT_REQUESTED: "Meminta export rekap", REPORT_EXPORT_COMPLETED: "Menyelesaikan export rekap", REPORT_EXPORT_FAILED: "Gagal membuat export rekap",
};

const NOTIFICATIONS: Record<string, string> = {
  JOURNAL_REMINDER: "pengingat jurnal mengajar", ALPHA_WARNING: "peringatan Alpha",
  SCHEDULE_TO_ACTIVITY: "perubahan jadwal menjadi kegiatan", ACTIVITY_CANCELLED: "pembatalan kegiatan",
  LEAVE_REQUEST_APPROVED: "pengajuan disetujui", LEAVE_REQUEST_REJECTED: "pengajuan ditolak",
  DISPENSATION_APPROVED: "dispensasi disetujui", DISPENSATION_REJECTED: "dispensasi ditolak",
  CLASS_INVITE: "undangan kelas", SISWA_INTI_ASSIGNED: "penetapan Siswa Inti", SISWA_INTI_REVOKED: "pencabutan Siswa Inti",
  EXPORT_COMPLETED: "export selesai", EXPORT_FAILED: "export gagal",
};

const LABELS: Record<string, string> = {
  name: "Nama", email: "Surel", nisn: "NISN", nip: "NIP", code: "Kode", roles: "Peran", is_active: "Status", archived: "Diarsipkan",
  deactivation_reason: "Alasan nonaktif", inactive_reason: "Alasan nonaktif", deactivated_at: "Dinonaktifkan pada", archived_at: "Diarsipkan pada",
  class_unassigned_at: "Tanpa kelas sejak", grade_level: "Tingkat", semester: "Semester", start_date: "Tanggal mulai", end_date: "Tanggal selesai",
  date: "Tanggal", date_from: "Dari tanggal", date_to: "Sampai tanggal", start_time: "Jam mulai", end_time: "Jam selesai", day_of_week: "Hari",
  class: "Kelas", classes: "Kelas", subject: "Mata pelajaran", subjects: "Mata pelajaran", teacher: "Guru", academic_year: "Tahun ajaran",
  wali_kelas: "Wali kelas", student: "Siswa", students: "Siswa", student_count: "Jumlah siswa", school_activity: "Kegiatan", activity_name: "Nama kegiatan",
  type: "Jenis", status: "Status", source: "Sumber", note: "Catatan", keterangan: "Keterangan", position: "Posisi", siswa_inti_position: "Posisi Siswa Inti",
  materi: "Materi", deskripsi_kegiatan: "Deskripsi kegiatan", correction_reason: "Alasan koreksi", filled_at: "Diisi pada", is_substitute: "Guru pengganti",
  is_filled: "Sudah diisi", is_update: "Perubahan data", is_self_confirmed: "Konfirmasi mandiri", confirmation_method: "Cara konfirmasi", confirmed_at: "Dikonfirmasi pada",
  marked_at: "Dicatat pada", triggered_at: "Dipicu pada", triggered_on_date: "Tanggal pemicu", expires_at: "Kode berlaku sampai", threshold: "Batas hari Alpha",
  alpha_days: "Jumlah hari Alpha", recipient_count: "Jumlah penerima", notification_type: "Jenis notifikasi", trigger_event: "Pemicu", target_scope: "Sasaran",
  recorded_count: "Jumlah siswa dicatat", exported_count: "Jumlah baris", exported_rows: "Jumlah baris", total: "Jumlah baris", scope: "Jenis rekap", detail: "Keterangan",
  auto_filled_schedules: "Jadwal terisi otomatis", auto_filled_with_status: "Diisi dengan status", effective_from_date: "Berlaku mulai",
  imported_templates: "Pola diimpor", skipped_templates: "Pola dilewati", generated_schedules: "Jadwal dibuat", removed_schedules: "Jadwal dihapus", schedules_removed: "Jadwal dihapus",
  converted_schedules: "Jadwal diubah menjadi kegiatan", reverted_schedules: "Jadwal dikembalikan", deleted_count: "Jumlah dihapus", skipped_count: "Jumlah dilewati",
  year: "Tahun", fetched_count: "Jumlah diambil", created_count: "Jumlah ditambahkan", updated_count: "Jumlah diperbarui", from_semester: "Dari semester", to_semester: "Ke semester",
  promoted_students_count: "Siswa naik kelas", graduated_students_count: "Siswa lulus", created_classes_count: "Kelas baru", mode: "Cara",
  created_by: "Dibuat oleh", uploaded_by: "Diunggah oleh", generated_by_user_id: "Dibuat oleh", generated_by_role: "Dibuat sebagai",
  user_id: "Akun", assigned_user_id: "Siswa ditetapkan", revoked_user_id: "Siswa dicabut",
  schedule_id: "Nomor jadwal", template_id: "Nomor pola jadwal", class_id: "Nomor kelas", class_ids: "Nomor kelas", subject_id: "Nomor mata pelajaran", teacher_id: "Nomor guru",
  target_teacher_id: "Nomor guru", scheduled_teacher_id: "Nomor guru terjadwal", confirmed_teacher_id: "Nomor guru yang hadir", filled_by_teacher_id: "Nomor guru pengisi",
  student_id: "Nomor siswa", journal_id: "Nomor jurnal", reminder_id: "Nomor pengingat", warning_id: "Nomor peringatan", leave_request_id: "Nomor pengajuan",
  school_activity_id: "Nomor kegiatan", academic_year_id: "Nomor tahun ajaran", from_academic_year_id: "Dari nomor tahun ajaran", to_academic_year_id: "Ke nomor tahun ajaran",
  migration_id: "Nomor migrasi", job_id: "Nomor export",
};

const VALUES: Record<string, string> = {
  ...ROLE_LABEL, guru_mapel: "Guru Mapel",
  hadir: "Hadir", izin: "Izin", sakit: "Sakit", alpha: "Alpha", dispensasi: "Dispensasi", tidak_hadir: "Tidak hadir", guru_pengganti: "Guru pengganti",
  draft: "Draft", disetujui: "Disetujui", ditolak: "Ditolak", pelajaran: "Pelajaran", kegiatan: "Kegiatan", nasional: "Libur nasional", sekolah: "Libur sekolah",
  ketua_kelas: "Ketua Kelas", wakil_ketua: "Wakil Ketua", sekretaris_1: "Sekretaris 1", sekretaris_2: "Sekretaris 2",
  manual_guru: "Ceklis guru", fallback_wali_kelas: "Ceklis wali kelas", manual_wali_kelas: "Ceklis wali kelas", auto_from_leave_request: "Otomatis dari pengajuan", auto_from_dispensation: "Otomatis dari dispensasi",
  manual_edit: "Koreksi", manual_correction: "Koreksi", qr_scan: "Pindai QR", kode_cadangan: "Kode cadangan",
  next_semester: "Ganti semester", grade_promotion: "Kenaikan kelas", create: "Data baru", update: "Perubahan data", no_class_30d: "30 hari tanpa kelas",
  dashboard_admin: "Rekap terpadu", guru_self: "Rekap guru", wali_kelas_self: "Rekap kelas", student_attendance: "Absensi siswa",
  teacher_attendance: "Kehadiran guru", teaching_journal: "Jurnal mengajar", school_activity_attendance: "Absensi kegiatan sekolah",
};

const DAYS = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const WRAPPERS = ["holiday", "activity", "template"];
const USER_KEYS = /(^|_)user_id$|^(created_by|uploaded_by|wali_kelas)$/;
const HIDDEN = /^(id|updated_at|created_at|platform_scope|roles_added|roles_removed)$|_url$/;
const SECRET = /password|passwd|token|secret|(^|_)(otp|pin|hash)(_|$)/i;

const isObject = (value: unknown): value is Payload => !!value && typeof value === "object" && !Array.isArray(value);
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const isEmpty = (value: unknown) => value == null || value === "" || (Array.isArray(value) && !value.length);
export const sentence = (code: string) => {
  const words = code.toLowerCase().replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};
const labelOf = (key: string) => LABELS[key] ?? sentence(key);
const visible = (key: string) => !HIDDEN.test(key) && !SECRET.test(key);

/** Waktu selalu WIB, tidak mengikuti zona waktu perangkat. */
export function formatTime(value: string, seconds = false) {
  return new Date(value).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: seconds ? "2-digit" : undefined,
  });
}

export function roleText(snapshot: string | null) {
  return snapshot ? snapshot.split(",").map((role) => VALUES[role.trim()] ?? role.trim()).join(" + ") : "—";
}

function unwrap(payload: Payload): Payload {
  return Object.entries(payload).reduce<Payload>(
    (result, [key, value]) => WRAPPERS.includes(key) && isObject(value) ? { ...result, ...value } : { ...result, [key]: value }, {},
  );
}

export function activitySummary(code: string, target: string, payload: Payload | null | undefined) {
  const data = unwrap(payload ?? {});
  if (code === "NOTIFICATION_BATCH_SENT") {
    const type = String(data.notification_type ?? "");
    return `Mengirim ${data.recipient_count ?? 0} notifikasi ${NOTIFICATIONS[type] ?? sentence(type).toLowerCase()}`.trim();
  }
  const subject = { ...data, ...(isObject(data.before) ? data.before : {}), ...(isObject(data.after) ? data.after : {}) };
  // Server menulis "SCHEDULE#4" atau "schedule:4" kalau tidak punya nama.
  const technical = !target || target === code || /^[A-Z_]+$|#\d+|^\w+:\d+$/.test(target);
  const lesson = [subject.class, subject.subject].filter(isObject).map((item) => item.name).join(", ");
  const name = technical ? subject.name || (code.startsWith("SCHEDULE") && lesson) || "" : target;
  const kind = code.startsWith("LEAVE_REQUEST") && data.type ? String(VALUES[String(data.type)] ?? data.type).toLowerCase() : "";
  return [EVENTS[code] ?? sentence(code), kind, name].filter(Boolean).join(" ");
}

function format(key: string, value: unknown, users: Map<string, string>): string {
  if (isEmpty(value)) return "—";
  if (key === "is_active") return value ? "Aktif" : "Tidak aktif";
  if (key === "notification_type") return sentence(NOTIFICATIONS[String(value)] ?? String(value));
  if (key === "trigger_event") return EVENTS[String(value)] ?? sentence(String(value));
  if (key === "target_scope") return String(value).replace(/^schedule:/, "Jadwal nomor ");
  if (key === "day_of_week") return DAYS[Number(value)] ?? String(value);
  if (USER_KEYS.test(key) && !isObject(value)) return users.get(String(value)) ?? `Akun nomor ${String(value)}`;
  if (typeof value === "boolean") return value ? "Ya" : "Tidak";
  if (Array.isArray(value)) return value.map((item) => format("", item, users)).join(", ");
  if (isObject(value))
    return typeof value.name === "string" ? value.name
      : Object.entries(value).filter(([child]) => visible(child)).map(([child, item]) => `${labelOf(child)}: ${format(child, item, users)}`).join(", ") || "—";
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}T/.test(text)) return formatTime(text);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return formatTime(text).split(",")[0];
  return VALUES[text] ?? text;
}

/** Memisahkan isi log menjadi pasangan nilai lama dan baru, serta keterangan lain. */
export function activityDetails(payload: Payload, users: Map<string, string>) {
  const { before, after, ...rest } = unwrap(payload);
  const diff: ActivityDiffItem[] = [];
  const details: ActivityDetailField[] = [];
  const compare = (key: string, oldValue: unknown, newValue: unknown) => {
    if (visible(key) && !same(oldValue, newValue))
      diff.push({ label: labelOf(key), oldValue: format(key, oldValue, users), newValue: format(key, newValue, users) });
  };

  if (isObject(before) && isObject(after)) {
    // "class_id" dan "class" berisi hal yang sama, jadi yang bernama saja yang ditampilkan.
    const named = (key: string) => key.replace(/(_user)?_id$/, "");
    const paired = Object.keys(after).filter((key) => key !== named(key) && (isObject(before[named(key)]) || isObject(after[named(key)]))).map(named);
    for (const key of Object.keys(after)) {
      if (paired.includes(key)) continue;
      const shown = paired.includes(named(key)) ? named(key) : key;
      compare(shown, before[shown], after[shown]);
    }
  }
  // jsonb mengacak urutan kunci, jadi urutan LABELS yang dipakai.
  const order = Object.keys(LABELS);
  for (const [key, value] of Object.entries(rest).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))) {
    const base = key.replace(/_(before|after)$/, "");
    if (base !== key && `${base}_before` in rest && `${base}_after` in rest) {
      if (key.endsWith("_before")) compare(base, value, rest[`${base}_after`]);
    } else if (visible(key) && !isEmpty(value) && !isObject(rest[key.replace(/(_user)?_id$/, "")])
      // Export yang selesai menyimpan letak file di server.
      && !(key === "detail" && /[\\/]/.test(String(value)))) {
      details.push({ label: labelOf(key), value: format(key, value, users) });
    }
  }
  return { diff, details };
}
