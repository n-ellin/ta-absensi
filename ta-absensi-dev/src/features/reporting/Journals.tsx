import { Table } from "@/components/ui/Table";
import { Dropdown } from "@/components/ui/Dropdown";
import { StateBox } from "@/components/ui/StateBox";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { useToast } from "@/components/ui/Toast";
import {
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Download,
  FilePlus2,
  MinusCircle,
  Pencil,
} from "lucide-react";
import { useCallback, useState } from "react";
import { useLocation, NavLink } from "react-router-dom";
import api from "@/core/api/api";
import { useHasRole } from "@/core/dummy/session";
import { useAuthStore } from "@/core/store/authStore";
import { Dates, csv, dateString, exportFile, useData, useDemo } from "./shared";
import { ReportFilter } from "./ReportFilter";
import { sampleJournals, type Entry, type JournalList } from "./journalData";
import {
  formatJournalDate,
  JournalDetailModal,
  JournalExportModal,
  JournalFormModal,
  JournalTeacherDrawer,
} from "./JournalModals";

export default function Journals() {
  const path = useLocation().pathname,
    teacher = path === "/jurnal-mengajar",
    hasAdmin = useHasRole("admin"),
    admin = hasAdmin && !teacher,
    demo = useDemo();
  const user = useAuthStore((s) => s.user?.id);
  const [today] = useState(() => dateString(new Date()));
  const [start, setStart] = useState(today.slice(0, 7) + "-01"),
    [end, setEnd] = useState(today);
  const [status, setStatus] = useState(""),
    [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Entry>(),
    [editing, edit] = useState(false),
    [exportOpen, setExportOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [modalError, setModalError] = useState("");
  const toast = useToast((s) => s.show);
  const valid = !!start && !!end && start <= end;
  const [filters, setFilters] = useState({
    teacher: "",
    class: "",
    subject: "",
  });
  const [drill, setDrill] = useState<number>();
  type Field = keyof typeof filters;
  const recap = path === "/rekap-jurnal";
  const params = {
    date_from: start,
    date_to: end,
    is_filled: status || undefined,
    teacher_id: drill || filters.teacher || undefined,
    class_id: filters.class || undefined,
    subject_id: filters.subject || undefined,
  };
  // Rekap per guru butuh semua baris (BE belum punya rekap terkelompok); daftar cukup satu halaman.
  const server = !demo && !recap;
  const serverPage = server ? page : 1;
  const load = useCallback(
    async (
      signal: AbortSignal,
    ): Promise<{ rows: Entry[]; total?: number }> => {
      if (!demo) {
        const rows: Entry[] = [];
        for (let index = serverPage; ; index++) {
          const response = await api.get("/journals", {
            signal,
            params: {
              date_from: start,
              date_to: end,
              is_filled: status || undefined,
              teacher_id: filters.teacher || undefined,
              class_id: filters.class || undefined,
              subject_id: filters.subject || undefined,
              page: index,
              limit: server ? 10 : 100,
            },
          });
          const list: JournalList = response.data.data;
          for (const row of list.items)
            rows.push(
              row.journal
                ? {
                    ...row,
                    journal: {
                      ...row.journal,
                      is_manual:
                        !!row.journal.corrected_by_user_id &&
                        !row.journal.filled_by_teacher_id,
                    },
                  }
                : row,
            );
          if (server) return { rows, total: list.meta.total };
          if (index >= list.meta.total_pages || !list.items.length)
            return { rows };
        }
      }
      const saved = JSON.parse(
        localStorage.getItem("demo-journals-" + user) || "{}",
      );
      const rows = sampleJournals()
        .filter(
          (r) =>
            (!teacher || r.teacher?.id === 1) &&
            r.date >= start &&
            r.date <= end,
        )
        .map((row) => {
          const journal = saved[row.date + "/" + row.schedule_id];
          return journal ? { ...row, journal, status_label: "Terisi" } : row;
        });
      return { rows };
    },
    [demo, user, teacher, start, end, status, filters, server, serverPage],
  );
  const { data: loaded, error, retry } = useData(load, valid);
  const records = loaded?.rows;
  const fields = Object.keys(filters) as Field[];
  const filtered = (records || []).filter(
    (r) =>
      server ||
      (fields.every((k) => !filters[k] || String(r[k]?.id) === filters[k]) &&
      (!status || String(!!r.journal) === status) &&
      (!drill || r.teacher?.id === drill)),
  );
  const groups = Array.from(new Set(filtered.map((r) => r.teacher?.id))).map(
    (id) => {
      const rows = filtered.filter((r) => r.teacher?.id === id);
      return {
        id,
        name: rows[0].teacher?.name,
        filled: rows.filter((r) => r.journal).length,
        total: rows.length,
        pending: rows.filter((r) => r.status_label === "Belum Diisi").length,
      };
    },
  );
  const total = filtered.length,
    filled = filtered.filter((r) => r.journal).length,
    count = recap ? groups.length : (loaded?.total ?? total);
  const data = records && {
    items: server ? filtered : filtered.slice((page - 1) * 10, page * 10),
    summary: {
      total_filled: filled,
      total_unfilled: total - filled,
      completion_rate_percent: total ? Math.round((100 * filled) / total) : 0,
    },
    meta: { total: count, total_pages: Math.ceil(count / 10) },
  };
  const draftKey =
    teacher && detail
      ? "jurnal-draft/" + user + "/" + detail.date + "/" + detail.schedule_id
      : undefined;
  const draft = draftKey
    ? JSON.parse(sessionStorage.getItem(draftKey) || "{}")
    : {};
  async function handleModalSubmit(values: {
    materi: string;
    deskripsi: string;
    alasan?: string;
  }) {
    if (!detail || busy) return;
    const body = {
      materi: values.materi,
      deskripsi_kegiatan: values.deskripsi,
      correction_reason: admin ? values.alasan : undefined,
      updated_at: detail.journal?.updated_at,
    };
    setBusy(true);
    setModalError("");
    try {
      if (demo) {
        const key = "demo-journals-" + user,
          saved = JSON.parse(localStorage.getItem(key) || "{}");
        saved[detail.date + "/" + detail.schedule_id] = {
          ...body,
          id: detail.journal?.id || detail.schedule_id,
          is_manual: admin && !detail.journal,
          updated_at: new Date().toISOString(),
        };
        localStorage.setItem(key, JSON.stringify(saved));
      } else if (detail.journal)
        await api.patch(
          "/journals/" + detail.journal.id + (admin ? "/correct" : ""),
          body,
        );
      else
        await api.post(
          "/schedules/" +
            detail.schedule_id +
            "/journal" +
            (admin ? "/admin-fill" : ""),
          body,
        );
      if (draftKey) sessionStorage.removeItem(draftKey);
      setDetail(undefined);
      retry();
      toast("Jurnal berhasil disimpan.", "success");
    } catch (e) {
      setModalError(
        (e as { response?: { data?: { message: string } } }).response?.data
          ?.message || "Gagal menyimpan jurnal.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function download(exportStart = start, exportEnd = end) {
    setBusy(true);
    try {
      if (demo && data) {
        const rows = filtered.filter(
          (r) => r.date >= exportStart && r.date <= exportEnd,
        );
        csv(
          [
            ["Tanggal", "Guru", "Kelas", "Materi"],
            ...rows.map((r) => [
              r.date,
              r.teacher?.name || "",
              r.class?.name || "",
              r.journal?.materi || "",
            ]),
          ],
          "Jurnal",
        );
        setExportOpen(false);
      } else {
        toast(
          await exportFile("/journals/export", {
            ...params,
            date_from: exportStart,
            date_to: exportEnd,
          }),
          "info",
        );
        setExportOpen(false);
      }
    } catch {
      toast("Gagal mengunduh jurnal.", "danger");
    } finally {
      setBusy(false);
    }
  }
  async function downloadPdf(entry: Entry) {
    if (demo || !entry.journal) return download();
    setBusy(true);
    try {
      toast(
        await exportFile(
          "/journals/" + entry.journal.id + "/pdf",
          {},
          "get",
          "Jurnal-" + entry.date + "-" + entry.journal.id + ".pdf",
        ),
        "info",
      );
    } catch {
      toast("Gagal mengunduh jurnal.", "danger");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="school-report">
      <header>
        <div>
          <h1>
            {teacher
              ? "Riwayat Jurnal"
              : path === "/kelola-jurnal"
                ? "Kelola Jurnal"
                : "Rekap Jurnal Mengajar"}
          </h1>
          <p>
            {teacher
              ? "Jurnal mengajar pada jadwal pelajaran hari efektif milik Anda"
              : path === "/kelola-jurnal"
                ? "Koreksi jurnal terisi dan isi manual jurnal kosong"
                : "Pantau kelengkapan pengisian jurnal mengajar seluruh guru"}
          </p>
        </div>
        {path !== "/kelola-jurnal" && (
          <Button
            variant="primary"
            disabled={!data?.meta.total || busy}
            onClick={() => setExportOpen(true)}
          >
            <Download size={15} />{" "}
            {teacher ? "Export Rekap" : "Export Excel"}
          </Button>
        )}
      </header>
      {admin && (
        <nav className="journal-tabs">
          <NavLink to="/kelola-jurnal">Kelola Jurnal</NavLink>
          <NavLink to="/rekap-jurnal">Rekap Jurnal Mengajar</NavLink>
        </nav>
      )}
      <div className="filters">
        <Dates
          start={start}
          end={end}
          change={(a, b) => {
            setStart(a);
            setEnd(b);
            setPage(1);
            setDetail(undefined);
          }}
        />
        {fields
          .filter((k) => !teacher || k !== "teacher")
          .map((k) => (
            <ReportFilter
              key={k}
              list={
                (
                  {
                    teacher: "teachers",
                    class: "classes",
                    subject: "subjects",
                  } as const
                )[k]
              }
              label={{ teacher: "Guru", class: "Kelas", subject: "Mapel" }[k]}
              value={filters[k]}
              change={(value) => {
                setFilters((previous) => ({ ...previous, [k]: value }));
                setDrill(undefined);
                setPage(1);
                setDetail(undefined);
              }}
            />
          ))}
        <Dropdown
          variant="filter"
          filterLabel="Status"
          value={status}
          options={[
            { value: "", label: "Semua" },
            { value: "true", label: "Terisi" },
            { value: "false", label: "Belum terisi" },
          ]}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      </div>
      {detail && editing && (
        <JournalFormModal
          key={`${detail.schedule_id}-${detail.date}-edit`}
          entry={detail}
          admin={admin}
          busy={busy}
          serverError={modalError}
          draft={draft}
          onDraftChange={(values) => {
            if (draftKey) {
              sessionStorage.setItem(draftKey, JSON.stringify(values));
            }
          }}
          onSubmit={handleModalSubmit}
          onClose={() => {
            setDetail(undefined);
            setModalError("");
          }}
        />
      )}
      {detail && !editing && (
        <JournalDetailModal
          entry={detail}
          today={today}
          teacher={teacher}
          onDownload={() => downloadPdf(detail)}
          onClose={() => setDetail(undefined)}
        />
      )}
      {exportOpen && (
        <JournalExportModal
          open={exportOpen}
          teacher={teacher}
          initialStart={start}
          initialEnd={end}
          busy={busy}
          onExport={(s, e) => download(s, e)}
          onClose={() => setExportOpen(false)}
        />
      )}
      {drill !== undefined && (
        <JournalTeacherDrawer
          open={drill !== undefined}
          teacherName={
            filtered.find((r) => r.teacher?.id === drill)?.teacher?.name ||
            "Guru"
          }
          start={start}
          end={end}
          entries={filtered.filter((r) => r.teacher?.id === drill)}
          onDownload={downloadPdf}
          onClose={() => {
            setDrill(undefined);
            setDetail(undefined);
          }}
        />
      )}
      {!valid ? (
        <Alert variant="warning">Pilih rentang tanggal yang valid.</Alert>
      ) : error ? (
        <StateBox kind="error" text={error} onRetry={retry} />
      ) : !data ? (
        <StateBox kind="loading" />
      ) : (
        <>
          {path === "/rekap-jurnal" && (
            <div className="journal-summary-card">
              <div className="journal-summary-row">
                <div className="journal-summary-big">
                  <strong>{data.summary.completion_rate_percent}%</strong>
                  <span>kelengkapan jurnal</span>
                </div>
                <div className="journal-summary-mid">
                  <span>
                    {data.summary.completion_rate_percent}% jurnal terisi dari{" "}
                    {filtered.length} jadwal pelajaran efektif
                  </span>
                  <div className="journal-progress">
                    <div
                      className={`journal-progress-bar ${data.summary.completion_rate_percent >= 85 ? "journal-progress-bar--good" : "journal-progress-bar--warn"}`}
                      style={{
                        width: `${Math.min(100, Math.max(0, data.summary.completion_rate_percent))}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="journal-summary-stats">
                  <div className="journal-stat-item">
                    <span className="journal-badge journal-badge--filled">
                      <CheckCircle2 size={13} /> Terisi
                    </span>
                    <span>{data.summary.total_filled}</span>
                  </div>
                  <div className="journal-stat-item">
                    <span className="journal-badge journal-badge--pending">
                      <Clock size={13} /> Belum Diisi
                    </span>
                    <span>{data.summary.total_unfilled}</span>
                  </div>
                  <div className="journal-stat-item">
                    <span className="journal-badge journal-badge--missed">
                      <MinusCircle size={13} /> Tidak Mengisi Jurnal
                    </span>
                    <span>
                      {Math.max(
                        0,
                        filtered.filter(
                          (r) =>
                            !r.journal && r.status_label !== "Belum Diisi",
                        ).length,
                      )}
                    </span>
                  </div>
                </div>
              </div>
              <p className="journal-summary-note">
                Kalkulasi hanya mencakup jadwal pelajaran hari efektif (jadwal
                kegiatan sekolah dan hari libur dikecualikan otomatis).
              </p>
            </div>
          )}
          <div className="panel">
            {path === "/rekap-jurnal" && groups.length > 0 ? (
              <div className="scroll">
                <Table>
                  <thead>
                    <tr>
                      {[
                        "Guru",
                        "Persentase kelengkapan",
                        "Terisi",
                        "Belum Diisi",
                        "Tidak Mengisi Jurnal",
                        "Aksi",
                      ].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {groups.slice((page - 1) * 10, page * 10).map((g) => {
                      const pct = Math.round((100 * g.filled) / g.total);
                      return (
                        <tr key={g.id}>
                          <td>{g.name}</td>
                          <td>
                            <div className="journal-pb">
                              <div className="journal-progress">
                                <div
                                  className={`journal-progress-bar ${pct >= 85 ? "journal-progress-bar--good" : "journal-progress-bar--warn"}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span>{pct}%</span>
                            </div>
                          </td>
                          <td>{g.filled}</td>
                          <td>{g.pending}</td>
                          <td>{g.total - g.filled - g.pending}</td>
                          <td>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setDrill(g.id);
                              }}
                            >
                              Detail
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>
            ) : !data.items.length ? (
              <StateBox
                kind="empty"
                text="Tidak ada jurnal pada rentang ini."
              />
            ) : (
              <div className="scroll">
                <Table>
                  <thead>
                    <tr>
                      {(teacher
                        ? [
                            "Tanggal",
                            "Jam",
                            "Kelas",
                            "Mata pelajaran",
                            "Materi",
                            "Status",
                            "Keterangan",
                            "Aksi",
                          ]
                        : [
                            "Tanggal",
                            "Guru (terjadwal / pengganti)",
                            "Kelas",
                            "Mata pelajaran",
                            "Materi",
                            "Status",
                            "Aksi",
                          ]
                      ).map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((r) => (
                      <tr key={r.schedule_id}>
                        <td>{formatJournalDate(r.date)}</td>
                        {teacher ? (
                          <td>
                            {r.start_time}–{r.end_time}
                          </td>
                        ) : (
                          <td>
                            <div>{r.teacher?.name}</div>
                            {r.substitute_teacher && (
                              <div className="journal-sub-teacher">
                                <ArrowLeftRight size={12} />
                                <span>
                                  Pengganti: {r.substitute_teacher.name}
                                </span>
                              </div>
                            )}
                          </td>
                        )}
                        <td>{r.class?.name}</td>
                        <td>{r.subject?.name}</td>
                        <td>{r.journal?.materi || "—"}</td>
                        <td>
                          <div className="d-flex flex-column align-items-start gap-1">
                            {r.journal ? (
                              <span className="journal-badge journal-badge--filled">
                                <CheckCircle2 size={13} /> Terisi
                              </span>
                            ) : r.status_label === "Belum Diisi" ? (
                              <span className="journal-badge journal-badge--pending">
                                <Clock size={13} /> Belum Diisi
                              </span>
                            ) : (
                              <span className="journal-badge journal-badge--missed">
                                <MinusCircle size={13} /> {r.status_label}
                              </span>
                            )}
                            {!teacher && r.journal?.correction_reason && (
                              <span className="journal-badge journal-badge--corrected">
                                <Pencil size={12} />{" "}
                                {r.journal.is_manual
                                  ? "Diisi Manual oleh Admin"
                                  : "Dikoreksi oleh Admin"}
                              </span>
                            )}
                          </div>
                        </td>
                        {teacher && (
                          <td>
                            {r.journal?.correction_reason ? (
                              <span className="journal-badge journal-badge--corrected">
                                <Pencil size={12} />{" "}
                                {r.journal.is_manual
                                  ? "Diisi Manual oleh Admin"
                                  : "Dikoreksi oleh Admin"}
                              </span>
                            ) : r.substitute_teacher ? (
                              <span className="journal-badge journal-badge--sub">
                                <ArrowLeftRight size={12} /> Diisi oleh Guru
                                Pengganti: {r.substitute_teacher.name}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                        )}
                        <td>
                          <div className="journal-actions">
                            <Button
                              variant="outline"
                              onClick={() => {
                                setDetail(r);
                                edit(false);
                                setModalError("");
                              }}
                            >
                              Detail
                            </Button>
                            {(path === "/kelola-jurnal" ||
                              (teacher &&
                                !r.is_read_only &&
                                r.date === today)) && (
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setDetail(r);
                                  edit(true);
                                  setModalError("");
                                }}
                              >
                                {r.journal ? (
                                  <>
                                    <Pencil size={13} />{" "}
                                    {admin ? "Koreksi" : "Ubah"}
                                  </>
                                ) : (
                                  <>
                                    <FilePlus2 size={13} />{" "}
                                    {admin ? "Isi Manual" : "Isi Jurnal"}
                                  </>
                                )}
                              </Button>
                            )}
                            {r.journal && (
                              <Button
                                variant="outline"
                                aria-label="Unduh jurnal"
                                disabled={busy}
                                onClick={() => downloadPdf(r)}
                              >
                                <Download size={14} />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </div>
          <Pagination
            page={page}
            pages={Math.max(1, data.meta.total_pages)}
            total={data.meta.total}
            offset={(page - 1) * 10}
            shown={
              recap ? Math.min(10, count - (page - 1) * 10) : data.items.length
            }
            unit={recap ? "guru" : "data"}
            onPage={setPage}
          />
        </>
      )}
    </section>
  );
}
