import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { TextareaField } from "@/components/ui/TextareaField";
import { StateBox } from "@/components/ui/StateBox";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { useCallback, useState, type FormEvent } from "react";
import { useLocation, NavLink } from "react-router-dom";
import api from "@/core/api/api";
import { useHasRole } from "@/core/dummy/session";
import { useAuthStore } from "@/core/store/authStore";
import { Dates, csv, dateString, exportFile, useData, useDemo } from "./shared";
import { sampleJournals, type Entry, type JournalList } from "./journalData";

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
    [busy, setBusy] = useState(false),
    [message, say] = useState("");
  const valid = !!start && !!end && start <= end;
  const [filters, setFilters] = useState({
    teacher: "",
    class: "",
    subject: "",
  });
  const [drill, setDrill] = useState<number>();
  type Field = keyof typeof filters;
  const recap = path === "/rekap-jurnal" && drill === undefined;
  const params = {
    date_from: start,
    date_to: end,
    is_filled: status || undefined,
    teacher_id: drill || filters.teacher || undefined,
    class_id: filters.class || undefined,
    subject_id: filters.subject || undefined,
  };
  const load = useCallback(
    async (signal: AbortSignal): Promise<Entry[]> => {
      if (!demo) {
        const rows: Entry[] = [];
        for (let index = 1; ; index++) {
          const response = await api.get("/journals", {
            signal,
            params: { date_from: start, date_to: end, page: index, limit: 100 },
          });
          const list: JournalList = response.data.data;
          rows.push(...list.items);
          if (index >= list.meta.total_pages || !list.items.length) return rows;
        }
      }
      const saved = JSON.parse(
        localStorage.getItem("demo-journals-" + user) || "{}",
      );
      return sampleJournals()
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
    },
    [demo, user, teacher, start, end],
  );
  const { data: records, error, retry } = useData(load, valid);
  const fields = Object.keys(filters) as Field[];
  const filtered = (records || []).filter(
    (r) =>
      fields.every((k) => !filters[k] || String(r[k]?.id) === filters[k]) &&
      (!status || String(!!r.journal) === status) &&
      (!drill || r.teacher?.id === drill),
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
    count = recap ? groups.length : total;
  const data = records && {
    items: filtered.slice((page - 1) * 10, page * 10),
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
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!detail || busy) return;
    const fields = new FormData(e.currentTarget);
    const body = {
      materi: String(fields.get("materi")).trim(),
      deskripsi_kegiatan: String(fields.get("deskripsi")).trim(),
      correction_reason: admin
        ? String(fields.get("alasan")).trim()
        : undefined,
      updated_at: detail.journal?.updated_at,
    };
    if (
      !body.materi ||
      !body.deskripsi_kegiatan ||
      (admin && !body.correction_reason)
    ) {
      say("Lengkapi semua kolom wajib.");
      return;
    }
    setBusy(true);
    try {
      if (demo) {
        const key = "demo-journals-" + user,
          records = JSON.parse(localStorage.getItem(key) || "{}");
        records[detail.date + "/" + detail.schedule_id] = {
          ...body,
          id: detail.journal?.id || detail.schedule_id,
          updated_at: new Date().toISOString(),
        };
        localStorage.setItem(key, JSON.stringify(records));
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
      say("Jurnal berhasil disimpan.");
    } catch (e) {
      say(
        (e as { response?: { data?: { message: string } } }).response?.data
          ?.message || "Gagal menyimpan jurnal.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function download() {
    setBusy(true);
    try {
      if (demo && data) {
        const rows = filtered;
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
      } else say(await exportFile("/journals/export", params));
    } catch {
      say("Gagal mengunduh jurnal.");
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
              : "Pantau kelengkapan pengisian jurnal mengajar seluruh guru"}
          </p>
        </div>
        <Button
          variant="outline"
          disabled={!data?.meta.total || busy}
          onClick={download}
        >
          Export {demo ? "CSV" : "Excel"}
        </Button>
      </header>
      {admin && (
        <nav>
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
            <Dropdown
              key={k}
              variant="filter"
              filterLabel={
                { teacher: "Guru", class: "Kelas", subject: "Mapel" }[k]
              }
              value={filters[k]}
              options={[
                { value: "", label: "Semua" },
                ...Array.from(
                  new Map(
                    (records ?? []).flatMap((row) => {
                      const item = row[k];
                      return item
                        ? [[String(item.id), item.name] as const]
                        : [];
                    }),
                  ),
                  ([value, label]) => ({ value, label }),
                ),
              ]}
              onChange={(value) => {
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
      {message && <Alert variant="info">{message}</Alert>}
      {detail && (
        <section className="panel">
          <h2>
            {editing
              ? detail.journal
                ? "Ubah jurnal"
                : "Isi jurnal"
              : "Detail jurnal"}
          </h2>
          <p>
            {detail.date} · {detail.class?.name} · {detail.subject?.name}
          </p>
          {editing ? (
            <form
              key={detail.schedule_id}
              onSubmit={submit}
              onChange={(event) => {
                if (draftKey) {
                  const values = new FormData(event.currentTarget);
                  sessionStorage.setItem(
                    draftKey,
                    JSON.stringify(Object.fromEntries(values)),
                  );
                }
              }}
            >
              <Input
                containerClassName="mb-0"
                label="Materi"
                name="materi"
                required
                defaultValue={draft.materi ?? detail.journal?.materi}
              />
              <TextareaField
                containerClassName="mb-0"
                label="Deskripsi kegiatan"
                name="deskripsi"
                required
                defaultValue={
                  draft.deskripsi ?? detail.journal?.deskripsi_kegiatan
                }
              />
              {admin && (
                <TextareaField
                  containerClassName="mb-0"
                  label="Alasan koreksi"
                  name="alasan"
                  required
                />
              )}
              <footer>
                <Button
                  variant="outline"
                  type="button"
                  disabled={busy}
                  onClick={() => setDetail(undefined)}
                >
                  Batal
                </Button>
                <Button variant="primary" disabled={busy}>
                  Simpan jurnal
                </Button>
              </footer>
            </form>
          ) : (
            <>
              <h3>{detail.journal?.materi || detail.status_label}</h3>
              <p>{detail.journal?.deskripsi_kegiatan}</p>
              <p>{detail.journal?.correction_reason}</p>
              <Button variant="outline" onClick={() => setDetail(undefined)}>
                Tutup
              </Button>
            </>
          )}
        </section>
      )}
      {!valid ? (
        <Alert variant="warning">Pilih rentang tanggal yang valid.</Alert>
      ) : error ? (
        <StateBox kind="error" text={error} onRetry={retry} />
      ) : !data ? (
        <StateBox kind="loading" />
      ) : (
        <>
          {!teacher && (
            <div className="metrics">
              {[
                [
                  data.summary.completion_rate_percent + "%",
                  "Kelengkapan jurnal",
                ],
                [data.summary.total_filled, "Terisi"],
                [data.summary.total_unfilled, "Belum terisi"],
              ].map(([v, k]) => (
                <div key={k}>
                  <strong className="metric">{v}</strong>
                  {k}
                </div>
              ))}
            </div>
          )}
          {drill !== undefined && (
            <Button
              variant="outline"
              onClick={() => {
                setDrill(undefined);
                setPage(1);
                setDetail(undefined);
              }}
            >
              Kembali ke rekap guru
            </Button>
          )}
          <div className="panel">
            {recap && groups.length > 0 ? (
              <div className="scroll">
                <table>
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
                    {groups.slice((page - 1) * 10, page * 10).map((g) => (
                      <tr key={g.id}>
                        <td>{g.name}</td>
                        <td>{Math.round((100 * g.filled) / g.total)}%</td>
                        <td>{g.filled}</td>
                        <td>{g.pending}</td>
                        <td>{g.total - g.filled - g.pending}</td>
                        <td>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setDrill(g.id);
                              setPage(1);
                            }}
                          >
                            Detail
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : !data.items.length ? (
              <StateBox
                kind="empty"
                text="Tidak ada jurnal pada rentang ini."
              />
            ) : (
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Tanggal",
                        "Jam",
                        "Guru",
                        "Kelas",
                        "Mata pelajaran",
                        "Materi",
                        "Status",
                        "Aksi",
                      ].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((r) => (
                      <tr key={r.schedule_id}>
                        <td>{r.date}</td>
                        <td>
                          {r.start_time}–{r.end_time}
                        </td>
                        <td>{r.teacher?.name}</td>
                        <td>{r.class?.name}</td>
                        <td>{r.subject?.name}</td>
                        <td>{r.journal?.materi || "—"}</td>
                        <td>{r.status_label}</td>
                        <td>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setDetail(r);
                              edit(false);
                              say("");
                            }}
                          >
                            Detail
                          </Button>{" "}
                          {(path === "/kelola-jurnal" ||
                            (teacher &&
                              !r.is_read_only &&
                              r.date === today)) && (
                            <Button
                              variant="outline"
                              onClick={() => {
                                setDetail(r);
                                edit(true);
                                say("");
                              }}
                            >
                              {r.journal ? "Ubah" : "Isi jurnal"}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <Pagination
            page={page}
            pages={Math.max(1, data.meta.total_pages)}
            total={data.meta.total}
            offset={(page - 1) * data.items.length}
            shown={data.items.length}
            unit="data"
            onPage={setPage}
          />
        </>
      )}
    </section>
  );
}
