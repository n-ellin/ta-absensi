import { needsWebOnlyNotice } from "@/features/auth/utils/deviceInfo";
import { StateBox } from "@/components/ui/StateBox";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useHasRole } from "@/core/dummy/session";
import api from "@/core/api/api";
import { ReportFilter } from "./ReportFilter";
import { DOWNLOADED, Dates, csv, dateString, exportFile, useData, useDemo } from "./shared";

const domains: Record<string, string> = {
  student_attendance: "Absensi Siswa",
  teacher_attendance: "Kehadiran Guru",
  teaching_journal: "Jurnal",
  school_activity_attendance: "Kegiatan Sekolah",
  my_journals: "Jurnal Saya",
  lesson_attendance: "Absensi Pelajaran",
  activity_attendance: "Absensi Kegiatan",
};
const metrics: Record<string, string> = {
  total_records: "Jumlah catatan",
  hadir_count: "Hadir",
  izin_count: "Izin",
  sakit_count: "Sakit",
  alpha_count: "Alpa",
  dispensasi_count: "Dispensasi",
  attendance_percent: "Persentase kehadiran",
  total_schedules: "Jumlah jadwal",
  guru_pengganti_count: "Guru pengganti",
  tidak_hadir_count: "Tidak hadir",
  self_confirmed_count: "Konfirmasi mandiri",
  total_required_schedules: "Jadwal efektif",
  total_filled: "Terisi",
  total_unfilled: "Belum terisi",
  completion_percent: "Kelengkapan jurnal",
  total_activities: "Jumlah kegiatan",
};
type Summary = Record<string, Record<string, number>>;
type Job = {
  id: number;
  status: string;
  created_at: string;
  is_expired: boolean;
  download_url?: string;
  platform_scope?: string;
  rows?: (string | number)[][];
};
const jobStatus: Record<string, string> = {
  pending: "Menunggu giliran",
  processing: "Sedang disiapkan",
  completed: "Siap diunduh",
  failed: "Gagal, coba export ulang",
};
/** Satu baris riwayat; export yang masih berjalan dipantau sampai selesai. */
function JobRow({ job, disabled, onDownload }: {
  job: Job;
  disabled: (job: Job) => boolean;
  onDownload: (job: Job) => void;
}) {
  const [row, setRow] = useState(job);
  const running = row.status === "pending" || row.status === "processing";
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      api.get("/reports/export/" + job.id).then((r) => setRow(r.data.data)).catch(() => {});
    }, 4000);
    return () => clearInterval(timer);
  }, [running, job.id]);
  return (
    <p>
      {new Date(row.created_at).toLocaleString("id-ID")} ·{" "}
      <span role="status">
        {row.is_expired ? "Kedaluwarsa" : (jobStatus[row.status] ?? row.status)}
      </span>{" "}
      {(row.download_url || row.rows) && (
        <Button variant="outline" disabled={disabled(row)} onClick={() => onDownload(row)}>
          Unduh
        </Button>
      )}
    </p>
  );
}
function sample(
  start: string,
  end: string,
  filtered: boolean,
  individual: boolean,
) {
  const today = new Date();
  let days = 0;
  for (let i = 0; i < 30; i++) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    const value = dateString(day);
    if (value >= start && value <= end && day.getDay() % 6 !== 0) days++;
  }
  const students = individual ? 1 : filtered ? 15 : 30;
  const total = days * students,
    absent = Math.floor(total / 30);
  const attendance = {
    total_records: total,
    hadir_count: total - 3 * absent,
    izin_count: absent,
    sakit_count: absent,
    alpha_count: absent,
    attendance_percent: total
      ? Math.round((100 * (total - 3 * absent)) / total)
      : 0,
  };
  const journals = {
    total_required_schedules: days * 4,
    total_filled: days * 3,
    total_unfilled: days,
    completion_percent: days ? 75 : 0,
  };
  const activity = { ...attendance, total_activities: days };
  return {
    student_attendance: attendance,
    teacher_attendance: {
      total_schedules: days * 4,
      hadir_count: days * 3,
      guru_pengganti_count: days,
      tidak_hadir_count: 0,
    },
    teaching_journal: journals,
    school_activity_attendance: activity,
    my_journals: journals,
    lesson_attendance: attendance,
    activity_attendance: activity,
  };
}
export default function Reports() {
  const path = useLocation().pathname,
    personal = path === "/rekap",
    homeroom = path === "/rekap-kelas",
    integrated = !personal && !homeroom;
  const all = useHasRole("admin", "waka_kurikulum"),
    demo = useDemo();
  const keys = personal
    ? ["student_attendance", "my_journals"]
    : homeroom
      ? ["lesson_attendance", "activity_attendance"]
      : all
        ? Object.keys(domains).slice(0, 4)
        : ["student_attendance", "school_activity_attendance"];
  const endpoint = personal
    ? "/reports/my-summary"
    : homeroom
      ? "/reports/class-summary"
      : "/reports/summary";
  const [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [tab, setTab] = useState(keys[0]),
    [history, showHistory] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]),
    [busy, setBusy] = useState(false);
  const toast = useToast((s) => s.show);
  const [classId, setClassId] = useState(""),
    [studentId, setStudentId] = useState(""),
    [subjectId, setSubjectId] = useState("");
  const valid =
    !!start &&
    !!end &&
    start <= end &&
    Date.parse(end) - Date.parse(start) <= 365 * 86400000;
  const current = keys.includes(tab) ? tab : keys[0];
  const load = useCallback(
    async (signal: AbortSignal): Promise<Summary> =>
      demo
        ? sample(start, end, !!(classId || subjectId), !!studentId)
        : (
            await api.get(endpoint, {
              params: {
                start_date: start,
                end_date: end,
                class_id: classId || undefined,
                subject_id: subjectId || undefined,
                student_id: studentId || undefined,
              },
              signal,
            })
          ).data.data,
    [demo, start, end, endpoint, classId, studentId, subjectId],
  );
  const { data, error, retry } = useData(load, valid);
  const loadJobs = useCallback(
    async (signal: AbortSignal): Promise<Job[]> =>
      demo
        ? jobs
        : (await api.get("/reports/export", { signal })).data.data.items,
    [demo, jobs],
  );
  const log = useData(loadJobs, history);
  function dates(a: string, b: string) {
    setStart(a);
    setEnd(b);
  }
  function period(index: number) {
    const now = new Date(),
      from = new Date(now);
    if (index === 0) from.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    else
      from.setMonth(
        index === 1 ? now.getMonth() : now.getMonth() < 6 ? 0 : 6,
        1,
      );
    dates(dateString(from), dateString(now));
  }
  const mobile = needsWebOnlyNotice(["admin"], navigator);
  async function download(job?: Job) {
    if (mobile && (integrated || job?.platform_scope === "web_only")) return;
    setBusy(true);
    try {
      if (demo) {
        const rows = job?.rows || [
          ["Domain", "Indikator", "Nilai"],
          ...keys.flatMap((k) =>
            Object.entries(data?.[k] || {}).map(([m, v]) => [
              domains[k],
              metrics[m] || m,
              v,
            ]),
          ),
        ];
        csv(rows, "Rekap");
        if (!job)
          setJobs((j) => [
            {
              id: Date.now(),
              created_at: new Date().toISOString(),
              status: "Selesai",
              is_expired: false,
              rows,
            },
            ...j,
          ]);
        toast("File berhasil diunduh.", "success");
      } else if (job)
        toast(
          await exportFile("/reports/export/" + job.id + "/download", {}),
          "info",
        );
      else {
        const message = await exportFile(
          integrated ? "/reports/export" : endpoint + "/export",
          {
            start_date: start,
            end_date: end,
            class_id: Number(classId) || undefined,
            student_id: Number(studentId) || undefined,
            subject_id: Number(subjectId) || undefined,
          },
          "post",
        );
        toast(message, "info");
        // Data besar disiapkan di server: buka riwayat supaya prosesnya terlihat.
        if (message !== DOWNLOADED) showHistory(true);
      }
      if (history) log.retry();
    } catch {
      toast("Export gagal. Coba lagi.", "danger");
    } finally {
      setBusy(false);
    }
  }
  const hasData = (k: string) =>
    Object.values(data?.[k] || {}).some((n) => n > 0);
  return (
    <section className="school-report">
      <header>
        <h1>
          {personal ? "Rekap" : homeroom ? "Rekap Kelas" : "Rekap Terpadu"}
        </h1>
        <nav>
          <Button variant="outline" onClick={() => showHistory(!history)}>
            Riwayat Export
          </Button>
          <Button
            variant="primary"
            disabled={busy || (mobile && integrated) || !keys.some(hasData)}
            onClick={() => download()}
          >
            {integrated
              ? "Export " + (demo ? "CSV" : "Excel")
              : "Unduh Rekap Gabungan"}
          </Button>
        </nav>
      </header>
      {history && (
        <section className="panel">
          <header>
            <h2>Riwayat Export</h2>
            <nav>
              <Button variant="outline" onClick={log.retry}>
                Muat ulang
              </Button>
              <Button variant="outline" onClick={() => showHistory(false)}>
                Tutup
              </Button>
            </nav>
          </header>
          {log.error ? (
            <StateBox kind="error" text={log.error} onRetry={log.retry} />
          ) : !log.data ? (
            <StateBox kind="loading" />
          ) : !log.data.length ? (
            <StateBox kind="empty" text="Belum ada riwayat export." />
          ) : (
            log.data.map((j) => (
              <JobRow
                key={j.id}
                job={j}
                disabled={(row) => busy || row.is_expired || (mobile && row.platform_scope === "web_only")}
                onDownload={download}
              />
            ))
          )}
        </section>
      )}
      {!integrated && (
        <nav>
          {["Minggu ini", "Bulan ini", "Semester ini"].map((label, i) => (
            <Button variant="outline" key={label} onClick={() => period(i)}>
              {label}
            </Button>
          ))}
        </nav>
      )}
      <div className="filters">
        <Dates start={start} end={end} change={dates} />
        {integrated && (
          <>
            <ReportFilter
              list="classes"
              label="Kelas"
              value={classId}
              change={(id) => {
                setClassId(id);
                setStudentId("");
              }}
            />
            <ReportFilter
              list="students"
              label="Siswa"
              value={studentId}
              change={setStudentId}
              classId={classId}
            />
            <ReportFilter
              list="subjects"
              label="Mapel"
              value={subjectId}
              change={setSubjectId}
            />
          </>
        )}
      </div>
      <section className="panel">
        <nav>
          {keys.map((k) => (
            <Button
              variant="outline"
              key={k}
              aria-pressed={current === k}
              onClick={() => setTab(k)}
            >
              {domains[k]}
            </Button>
          ))}
        </nav>
        {!start || !end ? (
          <StateBox
            kind="empty"
            text="Pilih rentang tanggal untuk menampilkan data"
          />
        ) : !valid ? (
          <StateBox
            kind="empty"
            text="Pilih rentang tanggal yang valid, maksimal satu tahun."
          />
        ) : error ? (
          <StateBox kind="error" text={error} onRetry={retry} />
        ) : !data ? (
          <StateBox kind="loading" />
        ) : !hasData(current) ? (
          <StateBox kind="empty" text="Tidak ada data pada rentang ini." />
        ) : (
          <>
            <h2 className="mt-4">{domains[current]}</h2>
            <div key={current} className="metrics">
              {Object.entries(data[current]).map(([k, v]) => (
                <div key={k}>
                  <strong className="metric">
                    {v}
                    {k.endsWith("percent") ? "%" : ""}
                  </strong>
                  {metrics[k] || k}
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </section>
  );
}
