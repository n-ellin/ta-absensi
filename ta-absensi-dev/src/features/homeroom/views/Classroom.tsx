import { Button } from "@/components/ui/Button";
import { useCallback, useEffect, useState } from "react";
import { Info, School, UserPlus } from "lucide-react";
import { useHasRole } from "@/core/session";
import { StateBox } from "@/components/ui/StateBox";
import { useToast } from "@/components/ui/Toast";
import { currentClassId, useMaster, type Siswa } from "@/features/master-data/data/store";
import { Card, EmptyBox, FilterBar, ListState, SearchBox, StatusBadge, useSim, type Column } from "@/features/master-data/components/common";
import { ClassInfoCards, RosterHead } from "@/features/master-data/components/ClassInfo";
import { masterDataService } from "@/features/master-data/services/masterDataService";
import { useData, useDemo } from "@/features/reporting/shared";
import { invite, positionOf } from "../services/homeroomService";
import { matches } from "../hooks/useHomeroom";
import { Officers } from "../components/Officers";
import { Completeness, Notice, Person, Progress, Table } from "../components/Shared";

const tabs = ["Anggota", "Undang Siswa", "Siswa Inti"];

export function Classroom() {
  const { kelas, siswa } = useMaster();
  const classId = useMaster(currentClassId);
  const room = kelas.find(k => k.id === classId);
  const wali = useHasRole("wali_kelas");
  const [sim] = useSim("kelas", "siswa");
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
  const eligible = useData(loadEligible, !demo && inviting && !!classId);
  const [busy, setBusy] = useState(false);

  async function add(student: Siswa) {
    setBusy(true);
    try {
      await invite(student);
      show(student.nama + " langsung bergabung ke kelas Anda dan telah diberi notifikasi");
    } catch (e) {
      show((e as Error).message, "danger");
    } finally {
      setBusy(false);
      if (!demo) eligible.retry();
    }
  }

  if (!room || sim === "loading" || sim === "error" || sim === "empty") return <section className="md-page hr-page">
    <h1>Kelas</h1>
    <Card>
      <ListState sim={sim === "empty" ? "" : sim} entity="kelas">
        {wali
          ? <EmptyBox title="Anda belum ditugaskan sebagai wali kelas" hint="" />
          : <EmptyBox title="Anda belum tergabung di kelas manapun." hint="Hubungi Wali Kelas Anda." />}
      </ListState>
    </Card>
  </section>;
  const rows = inviting && !demo ? eligible.data ?? [] : (inviting ? siswa.filter(s => s.kelasId !== room.id) : members)
    .filter(s => matches(query, s.nama, wali ? s.nisn : ""));
  const posisi = (s: Siswa) => positionOf(s) ? <span className="hr-pill">{positionOf(s)}</span> : null;
  const columns: Column<Siswa>[] = inviting ? [
    { header: "Nama siswa", primary: true, render: s => <Person name={s.nama} detail={"NISN " + s.nisn} /> },
    { header: "NISN", mobileHide: true, render: s => s.nisn },
    { header: "Aksi", render: s =>
      <Button variant="custom" className="md-btn md-btn--primary md-btn--sm" disabled={busy} onClick={() => add(s)}><UserPlus size={14} /> Undang</Button> },
  ] : [
    { header: "No", render: () => null },
    { header: "Nama", primary: true, render: s => s.nama },
    ...(wali ? [
      { header: "NISN", render: (s: Siswa) => s.nisn },
      { header: "Status", badge: true, desktopHide: true, render: (s: Siswa) => <span className="d-inline-flex gap-1">{posisi(s)}<StatusBadge aktif={s.aktif} /></span> },
    ] : []),
    { header: "Posisi", badge: true, mobileHide: wali, render: posisi },
  ];
  const roster = <RosterHead title={wali ? `Anggota kelas (${members.length} siswa)` : "Teman Sekelas"} tahun={room.tahun} />;

  return <section className="md-page md-page--detail hr-page">
    {wali && <div className="md-tabs">
      {tabs.map((label, index) => <Button variant="custom" key={label} aria-pressed={tab === index}
        className={"md-tab" + (tab === index ? " is-active" : "")}
        onClick={() => { if (index !== tab) { setTab(index); setQuery(""); } }}>{label}</Button>)}
    </div>}
    {tab !== 2 && <h1 className={tab === 0 ? "d-none d-md-flex" : ""}>{room.nama}</h1>}
    <div key={tab} className={"md-page hr-enter" + (tab === 0 ? " md-page--detail" : "")}>
      {tab === 0 && <>
        <div className="d-none d-md-block"><ClassInfoCards kelas={room} /></div>
        <div className="hr-box hr-room d-md-none">
          <h1>{room.nama}</h1>
          <span>Tingkat {room.tingkat}</span>
          <span>Wali Kelas: {room.waliKelas ?? "Belum Ditentukan"}</span>
        </div>
        {wali && <div className="hr-box hr-summary">
          <small>Siswa Inti terisi</small><Progress count={count} />
          <Completeness count={count} />
        </div>}
        {wali && <FilterBar>
          <SearchBox value={query} onChange={setQuery} placeholder="Cari nama atau NISN..." />
        </FilterBar>}
        {members.length > 0
          ? <Table rows={rows} columns={columns} query={query} unit="siswa" header={roster} empty="Siswa tidak ditemukan" />
          : <Card>{roster}<EmptyBox title="Belum ada siswa di kelas ini" hint="" /></Card>}
      </>}
      {inviting && <div className="md-page hr-invite">
        <div className="hr-box hr-search">
          <b>Cari siswa</b>
          <SearchBox value={query} onChange={setQuery} placeholder="Cari nama, NISN, atau surel siswa" />
          <small><Info size={14} /> Siswa yang diundang langsung tergabung ke kelas Anda tanpa perlu konfirmasi persetujuan dan otomatis menerima notifikasi.</small>
        </div>
        {eligible.error
          ? <Notice kind="error" title="Daftar siswa tidak dapat dimuat" hint="Terjadi kesalahan saat mengambil daftar siswa. Periksa koneksi Anda lalu coba lagi." action="Coba lagi" onAction={eligible.retry} />
          : !demo && !eligible.data
            ? <StateBox kind="loading" />
            : rows.length === 0
              ? query.trim()
                ? <Notice title="Tidak ditemukan siswa aktif tanpa kelas dengan kata kunci ini" hint="Siswa tersebut mungkin sudah memiliki kelas atau akunnya belum aktif kembali." />
                : <Notice icon={School} title="Belum ada siswa aktif tanpa kelas" hint="Siswa yang sudah memiliki kelas tidak dapat diundang melalui jalur ini." />
              : <Table rows={rows} columns={columns} query={query} unit="siswa" empty="" />}
      </div>}
      {tab === 2 && <Officers room={room} members={members} />}
    </div>
  </section>;
}
