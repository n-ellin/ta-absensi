import { sampleJournals } from "@/core/dummyData";
import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import { useHasRole } from "@/core/session";
import { useAuthStore } from "@/core/store/authStore";
import type { Entry } from "../journalData";
import { journalService, type JournalParams } from "../services/journalService";
import { dateString, useData, useDemo } from "../shared";
import { countJournals } from "../utils/journal";

const PAGE_SIZE = 10;
const NO_FILTER = { teacher: "", class: "", subject: "", status: "" };
const PEOPLE_AND_CLASS = ["teacher", "class", "subject"] as const;

export type JournalFilters = typeof NO_FILTER;

const isValidRange = ({ start, end }: { start: string; end: string }) => !!start && !!end && start <= end;

/** Daftar dan rekap jurnal; tampilannya ditentukan alamat halaman. */
export function useJournals() {
  const { pathname: path, state: from } = useLocation();
  const navigate = useNavigate();
  const toast = useToast((s) => s.show);
  const teacher = path === "/jurnal-mengajar";
  const recap = path === "/rekap-jurnal";
  const admin = useHasRole("admin") && !teacher;
  const demo = useDemo();
  const user = useAuthStore((s) => s.user?.id);
  const [today] = useState(() => dateString(new Date()));
  const [range, setRangeValue] = useState({ start: today.slice(0, 7) + "-01", end: today });
  const [filters, setFilters] = useState(NO_FILTER);
  const [page, setPage] = useState(1);
  const [drill, setDrill] = useState<number>();
  const [selected, setSelected] = useState<{ entry: Entry; editing: boolean }>();
  const [draft, setDraft] = useState({ range, filters });
  const valid = isValidRange(range);

  // Rekap per guru butuh semua baris (BE belum punya rekap terkelompok); daftar cukup satu halaman.
  const server = !demo && !recap;
  const serverPage = server ? page : 1;

  const load = useCallback(
    async (signal: AbortSignal): Promise<{ rows: Entry[]; total?: number }> => {
      if (demo) {
        const saved = JSON.parse(localStorage.getItem("demo-journals-" + user) || "{}");
        const rows = sampleJournals()
          .filter((r) => (!teacher || r.teacher?.id === 1) && r.date >= range.start && r.date <= range.end)
          .map((row) => {
            const journal = saved[row.date + "/" + row.schedule_id];
            return journal ? { ...row, journal, status_label: "Terisi" } : row;
          });
        return { rows };
      }
      const params: JournalParams = {
        date_from: range.start,
        date_to: range.end,
        // Kelengkapan rekap dihitung dari semua jadwal, jadi status tidak ikut disaring di server.
        is_filled: (server && filters.status) || undefined,
        teacher_id: filters.teacher || undefined,
        class_id: filters.class || undefined,
        subject_id: filters.subject || undefined,
      };
      const rows: Entry[] = [];
      for (let index = serverPage; ; index++) {
        const list = await journalService.list({ ...params, page: index, limit: server ? PAGE_SIZE : 100 }, signal);
        rows.push(...list.items);
        if (server) return { rows, total: list.meta.total };
        if (index >= list.meta.total_pages || !list.items.length) return { rows };
      }
    },
    [demo, user, teacher, range, filters, server, serverPage],
  );
  const { data, error, retry } = useData(load, valid);

  // "Isi Jurnal" di Jadwal Mengajar dan notifikasi jurnal: buka jadwal itu, walau tidak ada di halaman tabel yang tampil.
  const scheduleId: string | undefined = teacher ? from?.isiJurnal : undefined;
  const scheduleDate: string = from?.tanggal ?? today;
  useEffect(() => {
    if (!scheduleId) return;
    const controller = new AbortController();
    journalService
      .list({ date_from: scheduleDate, date_to: scheduleDate, limit: 100 }, controller.signal)
      .then(({ items }) => {
        const entry = items.find((r) => String(r.schedule_id) === scheduleId);
        if (entry) setSelected({ entry, editing: !entry.is_read_only && entry.date === today });
        else toast("Jadwal ini sudah tidak ada di daftar jurnal Anda", "danger");
      })
      .catch(() => {
        if (!controller.signal.aborted) toast("Jurnal belum bisa dibuka. Pilih jadwalnya dari daftar di halaman ini.", "danger");
      })
      .finally(() => {
        // Dihapus dari riwayat supaya form tidak terbuka lagi saat halaman dimuat ulang.
        if (!controller.signal.aborted) navigate(path, { replace: true, state: null });
      });
    return () => controller.abort();
  }, [scheduleId, scheduleDate, today, path, navigate, toast]);

  const applyFilter = (next: typeof draft) => { setRangeValue(next.range); setFilters(next.filters); setPage(1); };
  const hasStatus = (r: Entry) => !filters.status || String(!!r.journal) === filters.status;
  const matched = (data?.rows ?? []).filter(
    (r) => server || PEOPLE_AND_CLASS.every((k) => !filters[k] || String(r[k]?.id) === filters[k]),
  );
  const listed = server || recap ? matched : matched.filter(hasStatus);
  const groups = recap
    ? [...new Set(matched.map((r) => r.teacher?.id))]
        .map((id) => matched.filter((r) => r.teacher?.id === id))
        .filter((rows) => rows.some(hasStatus))
        .map((rows) => ({ id: rows[0].teacher?.id, name: rows[0].teacher?.name, ...countJournals(rows) }))
    : [];
  const offset = (page - 1) * PAGE_SIZE;
  const total = recap ? groups.length : (data?.total ?? listed.length);
  const pageGroups = groups.slice(offset, offset + PAGE_SIZE);
  const rows = server ? listed : listed.slice(offset, offset + PAGE_SIZE);

  return {
    teacher, recap, admin, today, range, filters, valid, selected,
    state: !valid ? "invalid" : error ? "error" : !data ? "loading" : total ? "default" : "empty",
    /** Semua baris yang cocok, untuk ekspor mode contoh. */
    entries: recap ? matched.filter(hasStatus) : listed,
    rows, groups: pageGroups,
    summary: countJournals(matched),
    drill: drill === undefined ? undefined : matched.filter((r) => r.teacher?.id === drill),
    paging: {
      page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), total, offset,
      shown: recap ? pageGroups.length : rows.length, unit: recap ? "guru" : "data", onPage: setPage,
    },
    reload: retry,
    setRange: (value: typeof range) => { setRangeValue(value); setPage(1); },
    setFilter: (key: keyof JournalFilters, value: string) => {
      setFilters((previous) => ({ ...previous, [key]: value }));
      setPage(1);
    },
    // Filter di HP: pilihan baru berlaku setelah "Terapkan".
    sheet: {
      draft, valid: isValidRange(draft.range),
      setRange: (value: typeof range) => setDraft((d) => ({ ...d, range: value })),
      setFilter: (key: keyof JournalFilters, value: string) => setDraft((d) => ({ ...d, filters: { ...d.filters, [key]: value } })),
      open: () => setDraft({ range, filters }),
      apply: () => applyFilter(draft),
      reset: () => applyFilter({ range: { start: today.slice(0, 7) + "-01", end: today }, filters: NO_FILTER }),
    },
    openGroup: setDrill,
    closeGroup: () => setDrill(undefined),
    open: (entry: Entry, editing: boolean) => setSelected({ entry, editing }),
    close: () => setSelected(undefined),
  };
}
