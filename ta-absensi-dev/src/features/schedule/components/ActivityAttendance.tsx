import { useCallback, useState } from "react";
import { isAxiosError } from "axios";
import api from "@/core/api/api";
import { useData } from "@/features/reporting/shared";

interface Choice {
  school_activity_id: number;
  class_id: number;
  class_name: string;
  date: string;
  name: string;
}
interface Agenda {
  id: number;
  date: string;
  name: string;
  classes: { id: number; name: string }[];
}
interface Participant {
  student_id: number;
  student_name: string;
  status: string | null;
  prefilled_status?: string;
  leave_request_outcome: string | null;
  attendance_id: number | null;
  updated_at: string | null;
  note: string | null;
}
const statuses = ["hadir", "izin", "sakit", "alpha", "dispensasi"];

export function ActivityAttendance({ staff, correct, wali }: { staff: boolean; correct: boolean; wali: boolean }) {
  const [personal, setPersonal] = useState(!staff);
  const [selection, setSelection] = useState("");
  const [date, setDate] = useState("");
  const load = useCallback(async (signal: AbortSignal): Promise<Choice[]> => {
    if (personal) {
      const response = await api.get("/classes/my/school-activities", { signal, params: { start_date: date || undefined, end_date: date || undefined } });
      return response.data.data.activities ?? [];
    }
    const choices: Choice[] = [];
    let page = 1;
    let pages: number;
    do {
      const response = await api.get("/school-activities", { signal, params: { page, limit: 100, date_from: date || undefined, date_to: date || undefined } });
      const agenda: Agenda[] = response.data.data.items ?? [];
      for (const activity of agenda) {
        for (const group of activity.classes ?? []) {
          choices.push({ school_activity_id: activity.id, class_id: group.id, class_name: group.name, date: activity.date, name: activity.name });
        }
      }
      pages = response.data.data.meta.total_pages;
      page++;
    } while (page <= pages);
    return choices;
  }, [personal, date]);
  const list = useData(load);
  const key = (c: Choice) => c.school_activity_id + "/" + c.class_id;
  const choice = list.data?.find(c => key(c) === selection);
  return <section className="card p-3 d-grid gap-3">
    {wali && staff && <label><input type="checkbox" checked={personal} onChange={e => { setPersonal(e.target.checked); setSelection(""); }} /> Ceklis sebagai wali kelas</label>}
    <label>Tanggal kegiatan <input type="date" value={date} onChange={e => { setDate(e.target.value); setSelection(""); }} /></label>
    <label>Kegiatan dan kelas <select className="form-select" value={selection} onChange={e => setSelection(e.target.value)}>
      <option value="">Pilih kegiatan dan kelas</option>
      {list.data?.map(c => <option key={key(c)} value={key(c)}>{c.date} · {c.name} · {c.class_name}</option>)}
    </select></label>
    {list.error ? <p role="alert">{list.error} <button onClick={list.retry}>Coba lagi</button></p>
      : !list.data ? <p>Memuat kegiatan…</p> : !list.data.length && <p>Tidak ada kegiatan pada periode ini.</p>}
    {choice && <Roster key={selection + personal} choice={choice} personal={personal} correct={correct && !personal} />}
  </section>;
}

function Roster({ choice, personal, correct }: { choice: Choice; personal: boolean; correct: boolean }) {
  const base = "/school-activities/" + choice.school_activity_id + "/classes/" + choice.class_id;
  const load = useCallback(async (signal: AbortSignal): Promise<Participant[]> => {
    const response = await api.get(base + "/participants", { signal });
    return response.data.data.participants ?? [];
  }, [base]);
  const roster = useData(load);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [draft, setDraft] = useState<Record<number, string>>({});
  const [reasons, setReasons] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const refresh = () => { setDraft({}); setReasons({}); roster.retry(); };
  const value = (r: Participant) => draft[r.student_id] ?? r.status ?? r.prefilled_status ?? "";
  async function save(row?: Participant) {
    if (busy || !roster.data) return;
    setBusy(true);
    setMessage("");
    try {
      if (row && correct) {
        const body = { status: value(row), note: row.note, correction_reason: reasons[row.student_id]?.trim() };
        if (row.attendance_id) await api.patch("/activity-attendances/" + row.attendance_id + "/correct", { ...body, updated_at: row.updated_at });
        else await api.post("/activity-attendances/correct", { ...body, school_activity_id: choice.school_activity_id, class_id: choice.class_id, student_id: row.student_id });
      } else if (personal) {
        const items = roster.data.filter(r => value(r) && value(r) !== r.status).map(r => ({
          student_id: r.student_id, status: value(r), updated_at: r.updated_at, note: r.note,
        }));
        if (!items.length) return;
        await api.post(base + "/attendances", { items });
      } else return;
      refresh();
      setMessage("Absensi tersimpan.");
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        refresh();
        setMessage("Data telah berubah. Periksa status terbaru sebelum menyimpan kembali.");
      } else setMessage(isAxiosError(error) && error.response?.data?.message || "Gagal menyimpan absensi.");
    } finally { setBusy(false); }
  }
  return <>
    <label>Cari peserta <input className="form-control" value={query} onChange={e => setQuery(e.target.value)} /></label>
    <label>Filter status <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
      <option value="">Semua</option>{statuses.map(s => <option key={s}>{s}</option>)}
    </select></label>
    {roster.error && <p role="alert">{roster.error} <button onClick={roster.retry}>Coba lagi</button></p>}
    {!roster.error && !roster.data && <p>Memuat peserta…</p>}
    <div className="table-responsive"><table className="table"><thead><tr><th>Peserta</th><th>Hasil izin/sakit</th><th>Status</th>{correct && <th>Koreksi</th>}</tr></thead>
      <tbody>{roster.data?.filter(r => r.student_name.toLowerCase().includes(query.toLowerCase()) && (!statusFilter || (r.status ?? r.prefilled_status) === statusFilter)).map(r =>
        <tr key={r.student_id}><td>{r.student_name}</td><td>{r.leave_request_outcome ?? "—"}</td><td>
          {personal || correct ? <select aria-label={"Status " + r.student_name} disabled={busy} value={value(r)} onChange={e => setDraft({ ...draft, [r.student_id]: e.target.value })}>
            <option value="" disabled>Pilih status</option>{statuses.map(s => <option key={s}>{s}</option>)}
          </select> : r.status ?? r.prefilled_status ?? "Belum diisi"}
        </td>{correct && <td><input aria-label={"Alasan koreksi " + r.student_name} placeholder="Alasan koreksi" disabled={busy} value={reasons[r.student_id] ?? ""} onChange={e => setReasons({ ...reasons, [r.student_id]: e.target.value })} />
          <button disabled={busy || !value(r) || !reasons[r.student_id]?.trim()} onClick={() => save(r)}>Simpan koreksi</button></td>}</tr>
      )}</tbody></table></div>
    {personal && <button className="btn btn-primary" disabled={busy || !roster.data?.some(r => value(r) && value(r) !== r.status)} onClick={() => save()}>Simpan ceklis</button>}
    {message && <p role="status">{message}</p>}
  </>;
}
