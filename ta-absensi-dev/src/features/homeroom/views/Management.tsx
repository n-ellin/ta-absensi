import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { StateBox } from "@/components/ui/StateBox";
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { LockKeyhole, Pencil, UserPlus } from "lucide-react";
import { useHasRole } from "@/core/dummy/session";
import { useData } from "@/features/reporting/shared";
import { useAuthStore } from "@/core/store/authStore";
import { useMaster } from "@/features/master-data/data/store";
import { ListState, SearchBox, useSim, type Column } from "@/features/master-data/components/common";
import { Person, Progress, Table } from "../components/Shared";
import { AssignmentDialog } from "../components/AssignmentDialog";
import { matches, useAssignment } from "../hooks/useHomeroom";
import { assignTeacher, fetchHomerooms, type HomeroomRow } from "../services/homeroomService";

export function Management() {
  const { kelas, tahun, guru, siswa } = useMaster();
  const admin = useHasRole("admin");
  const [sim] = useSim();
  const [query, setQuery] = useState("");
  const [picked, setYear] = useState("");
  // Waka Kesiswaan tidak punya izin GET /academic-years: pilihan tahun diturunkan dari data kelas.
  const years = tahun.length
    ? tahun.map(t => ({ id: Number(t.id), nama: t.nama, aktif: t.aktif }))
    : Array.from(new Map(kelas.map(k => [k.tahun, { id: k.yearId, nama: k.tahun, aktif: Boolean(k.tahunAktif) }])).values());
  const year = picked || (years.find(t => t.aktif) ?? years[0])?.nama || "";
  const [assigned, setAssigned] = useState("");
  const [filled, setFilled] = useState("");
  const editor = useAssignment();
  const editable = admin && tahun.some(t => t.nama === year && t.aktif);
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const yearId = years.find(t => t.nama === year)?.id;
  const load = useCallback((signal: AbortSignal) => fetchHomerooms(yearId ?? 0, signal), [yearId]);
  const overview = useData(load, !demo && !!yearId);
  const all: HomeroomRow[] = demo ? kelas.filter(k => k.tahun === year).map(k => {
    const members = siswa.filter(s => s.kelasId === k.id);
    return { ...k, size: members.length, count: members.filter(s => s.siswaInti).length };
  }) : overview.data ?? [];
  const rows = all.filter(k => matches(query, k.nama, k.waliKelas ?? "")
    && (!assigned || Boolean(k.waliKelas) === (assigned === "yes"))
    && (!filled || (filled === "full" ? k.count === 4 : filled === "empty" ? !k.count : k.count < 4)));

  function edit(k: HomeroomRow) {
    editor.open({
      title: "Wali Kelas: " + k.nama, current: k.waliKelas,
      candidates: guru.filter(g => g.aktif).map(g => ({ ...g, detail: g.email })),
      save: async id => {
        await assignTeacher(k.id, id);
        overview.retry();
      },
    });
  }

  const columns: Column<typeof rows[number]>[] = [
    { header: "Kelas", primary: true, render: k => k.nama },
    { header: "Wali Kelas", render: k => k.waliKelas ? <Person name={k.waliKelas} /> :
      <span className="hr-pill hr-warn">Belum Ditugaskan</span> },
    { header: "Jumlah Anggota", render: k => k.size },
    { header: "Siswa Inti Terisi", render: k => <Progress count={k.count} /> },
  ];
  if (admin) columns.push({ header: "Aksi", render: k =>
    <Button variant="custom" className="md-btn md-btn--outline md-btn--sm" disabled={!editable || !k.aktif}
      title={!editable || !k.aktif ? "Kelas atau tahun ajaran tidak aktif" : undefined} onClick={() => edit(k)}>
      {k.waliKelas ? <><Pencil size={14} /> Ubah</> : <><UserPlus size={14} /> Tetapkan</>}
    </Button> });

  return <section className="md-page hr-page">
    <header><h1>Manajemen Wali Kelas {!editable && <span className="hr-pill"><LockKeyhole size={12} /> Hanya lihat</span>}</h1>
      <p>{admin ? "Kelola Wali Kelas untuk setiap kelas tahun ajaran aktif." : "Pantau Wali Kelas dan kelengkapan Siswa Inti semua kelas."}</p>
    </header>
    <div className="md-tabs">
      <Link className="md-tab" to="/data-master/kelas">Data Kelas</Link>
      <span className="md-tab is-active">Wali Kelas</span>
    </div>
    <div className="hr-box hr-filters">
      <SearchBox value={query} onChange={setQuery} placeholder="Cari kelas atau wali kelas" />
      <Dropdown variant="filter" filterLabel="TA" value={year} onChange={setYear}
        options={years.map(t => ({ value: t.nama, label: t.nama + (t.aktif ? " (Aktif)" : "") }))} />
      <Dropdown variant="filter" filterLabel="Penugasan" value={assigned} onChange={setAssigned}
        options={[
          { value: "", label: "Semua" },
          { value: "yes", label: "Sudah Ditugaskan" },
          { value: "no", label: "Belum Ditugaskan" },
        ]} />
      <Dropdown variant="filter" filterLabel="Siswa Inti" value={filled} onChange={setFilled}
        options={[
          { value: "", label: "Semua" },
          { value: "full", label: "Lengkap" },
          { value: "partial", label: "Belum lengkap" },
          { value: "empty", label: "Kosong" },
        ]} />
    </div>
    <ListState sim={sim} entity="wali kelas">
      {overview.error ? <StateBox kind="error" text={overview.error} onRetry={overview.retry} />
        : !demo && yearId && !overview.data ? <StateBox kind="loading" />
        : <Table rows={rows} columns={columns} query={[year, query, assigned, filled].join("|")} unit="kelas" empty="Kelas tidak ditemukan" />}
    </ListState>
    {editor.dialog && <AssignmentDialog {...editor} />}
  </section>;
}
