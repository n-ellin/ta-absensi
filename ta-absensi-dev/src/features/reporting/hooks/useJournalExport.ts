import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import type { Entry } from "../journalData";
import { journalService } from "../services/journalService";
import { csv, exportFile, useDemo } from "../shared";
import type { useJournals } from "./useJournals";

type Source = Pick<ReturnType<typeof useJournals>, "teacher" | "range" | "filters" | "entries" | "valid">;

export function useJournalExport({ teacher, range, filters, entries, valid }: Source) {
  const demo = useDemo();
  const toast = useToast((s) => s.show);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [dates, setDatesValue] = useState(range);
  const [failed, setFailed] = useState(false);
  const datesValid = !!dates.start && !!dates.end && dates.start <= dates.end;

  const run = async (period: typeof range) => {
    setBusy(true);
    setFailed(false);
    try {
      if (demo) {
        const rows = entries.filter((r) => r.date >= period.start && r.date <= period.end);
        csv(
          [["Tanggal", "Guru", "Kelas", "Materi"], ...rows.map((r) => [r.date, r.teacher?.name || "", r.class?.name || "", r.journal?.materi || ""])],
          "Jurnal",
        );
      } else {
        const params = {
          date_from: period.start,
          date_to: period.end,
          is_filled: filters.status || undefined,
          teacher_id: filters.teacher || undefined,
          class_id: filters.class || undefined,
          subject_id: filters.subject || undefined,
        };
        // Server tetap mengirim berkas kosong, jadi jumlah datanya diperiksa dulu.
        const { meta } = await journalService.list({ ...params, limit: 1 });
        if (!meta.total) {
          toast("Tidak ada data pada rentang ini untuk diekspor", "info");
          return;
        }
        toast(await exportFile("/journals/export", params), "info");
      }
      setOpen(false);
    } catch {
      if (teacher) setFailed(true);
      else toast("Rekap belum berhasil diunduh. Periksa koneksi, lalu coba lagi.", "danger");
    } finally {
      setBusy(false);
    }
  };

  const downloadPdf = async (entry: Entry) => {
    if (demo || !entry.journal) return run(range);
    setBusy(true);
    try {
      toast(await exportFile(`/journals/${entry.journal.id}/pdf`, {}, "get", `Jurnal-${entry.date}-${entry.journal.id}.pdf`), "info");
    } catch {
      toast("Jurnal belum berhasil diunduh. Periksa koneksi, lalu coba lagi.", "danger");
    } finally {
      setBusy(false);
    }
  };

  return {
    busy, open, dates, datesValid, failed, downloadPdf,
    disabled: busy || !valid,
    /** Guru memilih rentang di modal; rekap memakai rentang yang sedang tampil. */
    start: () => {
      if (!teacher) return void run(range);
      setDatesValue(range);
      setFailed(false);
      setOpen(true);
    },
    submit: () => { if (datesValid && !busy) void run(dates); },
    setDates: (patch: Partial<typeof range>) => { setDatesValue((previous) => ({ ...previous, ...patch })); setFailed(false); },
    close: () => { if (!busy) setOpen(false); },
  };
}
