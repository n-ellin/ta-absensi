import { Button } from "@/components/ui/Button";
import { useCallback, useEffect, useState } from "react";
import { Users, UserPlus, School, BriefcaseBusiness, Info } from "lucide-react";
import { useHasRole } from "@/core/dummy/session";
import { useToast } from "@/components/ui/Toast";
import { currentClassId, useMaster, type Siswa } from "@/features/master-data/data/store";
import { ListState, SearchBox, useSim, EmptyBox, type Column } from "@/features/master-data/components/common";
import { masterDataService } from "@/features/master-data/services/masterDataService";
import { useData, useDemo } from "@/features/reporting/shared";
import { invite, positionOf } from "../services/homeroomService";
import { matches } from "../hooks/useHomeroom";
import { Officers } from "../components/Officers";
import { Person, Progress, Table } from "../components/Shared";

const tabs = ["Anggota", "Undang Siswa", "Siswa Inti"];

export function Classroom() {
  const { kelas, siswa } = useMaster();
  const classId = useMaster(currentClassId);
  const room = kelas.find(k => k.id === classId);
  const wali = useHasRole("wali_kelas");
  const [sim] = useSim();
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState("");
  const show = useToast(s => s.show);
  const members = siswa.filter(s => s.kelasId === room?.id);
  const count = members.filter(s => s.siswaInti).length;
  const inviting = wali && tab === 1;

  const demo = useDemo();
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);
  // GET /students milik wali kelas hanya berisi kelasnya, jadi calon anggota dicari lewat endpoint khusus.
  const loadEligible = useCallback(
    (signal: AbortSignal) => masterDataService.listEligibleStudents(classId, search, signal),
    [classId, search],
  );
  const eligible = useData(loadEligible, !demo && inviting && !!classId && !!search);
  const [busy, setBusy] = useState(false);

  async function add(student: Siswa) {
    setBusy(true);
    try {
      await invite(student);
      if (!demo) eligible.retry();
      show(student.nama + " berhasil diundang ke kelas.");
    } catch (e) {
      show((e as Error).message, "danger");
    } finally {
      setBusy(false);
    }
  }

  if (!room || (!wali && sim === "empty")) return wali
    ? <EmptyBox title="Anda belum ditugaskan sebagai wali kelas" hint="" />
    : <EmptyBox title="Anda belum tergabung di kelas manapun." hint="Hubungi Wali Kelas Anda." />;
  const rows = inviting && !demo ? eligible.data ?? [] : (inviting ? siswa.filter(s => s.kelasId !== room.id) : members)
    .filter(s => matches(query, s.nama, wali ? s.nisn : ""));
  const columns: Column<Siswa>[] = wali ? [
    { header: "Nama siswa", primary: true, render: s => <Person name={s.nama} /> },
    { header: "NISN", render: s => s.nisn },
    inviting ? { header: "Aksi", render: s =>
      <Button variant="custom" className="md-btn md-btn--primary md-btn--sm" disabled={busy} onClick={() => add(s)}><UserPlus size={14} /> Undang</Button> }
      : { header: "Posisi", badge: true, render: s => positionOf(s) ?
        <span className="hr-pill">{positionOf(s)}</span> : null },
  ] : [
    { header: "No", render: () => null },
    { header: "Nama", primary: true, render: s => s.nama },
    { header: "Posisi", badge: true, render: s => positionOf(s) },
  ];

  return <section className="md-page hr-page">
    <header>
      <h1>{wali ? "Kelas" : room.nama}</h1>
      <p>{wali ? "Kelola anggota dan Siswa Inti kelas Anda." : "Lihat informasi kelas dan teman sekelas Anda."}</p>
    </header>
    {wali && <div className="md-tabs">
      {tabs.map((label, index) => <Button variant="custom" key={label} aria-pressed={tab === index}
        className={"md-tab" + (tab === index ? " is-active" : "")}
        onClick={() => { if (index !== tab) { setTab(index); setQuery(""); } }}>{label}</Button>)}
    </div>}
    <ListState sim={sim} entity={wali ? tabs[tab] : "kelas"}>
      <div key={tab} className="md-page hr-enter">
        {wali && !inviting && <div className="hr-box hr-summary">
          <div className="hr-line"><Users size={20} /><div><b>{room.nama}</b><small>Tahun ajaran {room.tahun}</small></div></div>
          <div><small>Jumlah anggota</small><b>{members.length}</b></div>
          <div><small>Siswa Inti terisi</small><Progress count={count} /> <span className={"hr-pill " + (count === 4 ? "hr-ok" : "hr-warn")}>{count === 4 ? "Lengkap" : "Belum lengkap"}</span></div>
        </div>}
        {!wali && <div className="hr-grid">
          <article className="hr-box"><h2><School size={18} /> Informasi Kelas</h2>
            <p className="d-flex justify-content-between">Tingkat <b>{room.tingkat}</b></p>
            <div className="hr-line">Tahun Ajaran <b className="ms-auto">{room.tahun}</b></div>
          </article>
          <article className="hr-box"><h2><BriefcaseBusiness size={18} /> Wali Kelas</h2>
            <b>{room.waliKelas ?? "Wali Kelas belum ditetapkan"}</b><small>Diatur di Manajemen Wali Kelas</small>
          </article>
        </div>}
        {wali && tab === 2 ? <Officers members={members} /> : <>
          <div className="hr-box hr-search">
            {wali && <b>{inviting ? "Cari siswa" : "Pencarian"}</b>}
            <SearchBox value={query} onChange={setQuery} placeholder={wali ? "Cari nama atau NISN siswa" : "Cari nama teman sekelas"} />
            {inviting && <small><Info size={14} /> Siswa yang diundang langsung tergabung ke kelas Anda tanpa perlu konfirmasi.</small>}
          </div>
          {inviting && eligible.error && <p role="alert">{eligible.error} <Button variant="custom" className="md-btn md-btn--outline md-btn--sm" onClick={eligible.retry}>Coba lagi</Button></p>}
          {inviting && !demo && query.trim() && !eligible.data && !eligible.error && <p role="status">Mencari siswa…</p>}
          {(!inviting || (query.trim() && (demo || eligible.data))) && <Table rows={rows} columns={columns} query={query} unit="siswa"
            header={!wali && <h2 className="p-3 mb-0"><Users size={18} /> Teman Sekelas <span className="ms-auto">{room.tahun}</span></h2>}
            empty={members.length || inviting ? "Siswa tidak ditemukan" : "Belum ada anggota kelas"} />}
        </>}
      </div>
    </ListState>
  </section>;
}
