import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useAuthStore } from "@/core/store/authStore";
import { getErrorCode, getErrorMessage } from "@/features/student-attendance/utils";
import type { Entry } from "../journalData";
import { adminJournalSchema, teacherJournalSchema, type JournalForm } from "../schemas/journalSchema";
import { journalService } from "../services/journalService";
import { useDemo } from "../shared";

/** stale: harus muat ulang; closed: lewat hari; gone: form diganti pesan; offline: tersimpan sebagai draft. */
type Failure = { kind: "stale" | "closed" | "gone" | "offline" | "other"; message: string; title?: string };

const FALLBACK = "Jurnal belum tersimpan. Periksa koneksi, lalu coba lagi.";

function toFailure(error: unknown, admin: boolean, isEdit: boolean): Failure {
  const status = (error as { response?: { status: number } }).response?.status;
  if (!status)
    return admin
      ? { kind: "other", message: FALLBACK }
      : { kind: "offline", message: "Koneksi terputus. Tulisan Anda tersimpan sebagai draft lokal. Tekan Simpan lagi setelah koneksi kembali." };
  switch (getErrorCode(error)) {
    case "STALE_DATA":
      return { kind: "stale", message: "Data telah diubah pihak lain, muat ulang halaman" };
    case "JOURNAL_ALREADY_EXISTS":
      return { kind: "stale", message: "Jurnal untuk jadwal ini sudah terisi. Muat ulang tabel untuk melihat data terbaru." };
    case "JOURNAL_NOT_FOUND":
      return { kind: "gone", title: "Jurnal tidak ditemukan", message: "" };
    case "SCHEDULE_NOT_FOUND":
      return { kind: "gone", title: "Jadwal tidak ditemukan", message: "" };
    case "JOURNAL_EDIT_WINDOW_CLOSED":
      return {
        kind: "closed",
        message: isEdit
          ? "Batas waktu pengisian/pengubahan hari ini (23:59) telah berakhir. Hubungi Admin jika perlu pengisian manual atau koreksi."
          : "Draft tidak dapat dikirim karena batas waktu hari jadwal (23:59) sudah lewat. Salin teks Anda agar tidak hilang dan kirim ke Admin untuk pengisian manual.",
      };
    case "SCHEDULE_TYPE_NOT_SUPPORTED":
    case "SCHEDULE_NOT_YET_STARTED":
      if (admin) return { kind: "other", message: "Jadwal kegiatan, hari libur, atau jadwal hari depan tidak dapat diisi jurnalnya" };
      return getErrorCode(error) === "SCHEDULE_NOT_YET_STARTED"
        ? { kind: "gone", title: "Jurnal belum dapat diisi", message: "Jadwal belum berlangsung. Jurnal hanya dapat diisi pada tanggal pelaksanaan jadwal." }
        : { kind: "gone", title: "Jadwal tidak memerlukan jurnal", message: "Jadwal kegiatan sekolah dan hari libur tidak memerlukan pengisian jurnal mengajar." };
  }
  return { kind: "other", message: status >= 500 ? FALLBACK : getErrorMessage(error, FALLBACK) };
}

export function useJournalForm({ entry, admin, onClose, onReload }: {
  entry: Entry;
  admin: boolean;
  onClose: () => void;
  onReload: () => void;
}) {
  const demo = useDemo();
  const user = useAuthStore((s) => s.user?.id);
  const toast = useToast((s) => s.show);
  const draftKey = `jurnal-draft/${user}/${entry.date}/${entry.schedule_id}`;
  const [draft] = useState<Partial<JournalForm>>(() =>
    admin ? {} : JSON.parse(sessionStorage.getItem(draftKey) || "{}"),
  );
  const [values, setValues] = useState<JournalForm>({
    materi: draft.materi ?? entry.journal?.materi ?? "",
    deskripsi: draft.deskripsi ?? entry.journal?.deskripsi_kegiatan ?? "",
    alasan: "",
  });
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Failure>();

  const check = (admin ? adminJournalSchema : teacherJournalSchema).safeParse(values);
  const locked = failure?.kind === "closed";
  const blocked = saving || locked || failure?.kind === "stale";

  const finish = () => {
    if (!admin) sessionStorage.removeItem(draftKey);
    onClose();
    onReload();
  };

  const submit = async () => {
    setTouched(true);
    if (!check.success || blocked) return;
    setSaving(true);
    setFailure(undefined);
    try {
      if (demo) saveDemo(entry, check.data, admin, user);
      else await journalService.save(entry, check.data, admin);
      finish();
      toast("Jurnal berhasil disimpan.", "success");
    } catch (error) {
      if (!admin && getErrorCode(error) === "JOURNAL_ALREADY_EXISTS") {
        // Draft sengaja tidak dihapus: tulisan ini belum pernah terkirim.
        onClose();
        onReload();
        toast("Jurnal untuk jadwal ini sudah tersimpan, memuat data terbaru...", "info");
        return;
      }
      setFailure(toFailure(error, admin, !!entry.journal));
    } finally {
      setSaving(false);
    }
  };

  const copyDraft = async () => {
    try {
      await navigator.clipboard.writeText(`Materi: ${values.materi}\nDeskripsi Kegiatan: ${values.deskripsi}`);
      toast("Teks draft disalin.", "success");
    } catch {
      toast("Teks belum tersalin. Blok teks di isian, lalu salin manual.", "danger");
    }
  };

  return {
    values, submit, saving, failure, locked, blocked, copyDraft,
    reload: finish,
    isDraft: failure?.kind === "offline" || locked || !!(draft.materi || draft.deskripsi),
    error: (field: keyof JournalForm) =>
      touched ? check.error?.issues.find((issue) => issue.path[0] === field)?.message : undefined,
    set: (patch: Partial<JournalForm>) => {
      const next = { ...values, ...patch };
      setValues(next);
      if (!admin) sessionStorage.setItem(draftKey, JSON.stringify({ materi: next.materi, deskripsi: next.deskripsi }));
    },
  };
}

function saveDemo(entry: Entry, values: JournalForm, admin: boolean, user?: number) {
  const key = "demo-journals-" + user;
  const saved = JSON.parse(localStorage.getItem(key) || "{}");
  saved[entry.date + "/" + entry.schedule_id] = {
    id: entry.journal?.id || entry.schedule_id,
    materi: values.materi,
    deskripsi_kegiatan: values.deskripsi,
    correction_reason: admin ? values.alasan : undefined,
    is_manual: admin && !entry.journal,
    updated_at: new Date().toISOString(),
  };
  localStorage.setItem(key, JSON.stringify(saved));
}
