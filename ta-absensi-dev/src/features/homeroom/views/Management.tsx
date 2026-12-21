import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { useState } from "react";
import { Link } from "react-router-dom";
import { LockKeyhole, Pencil, UserPlus } from "lucide-react";
import { useHasRole } from "@/core/dummy/session";
import { useMaster, type Kelas } from "@/features/master-data/data/store";
import { ListState, SearchBox, useSim, type Column } from "@/features/master-data/components/common";
import { Person, Progress, Table } from "../components/Shared";
import { AssignmentDialog } from "../components/AssignmentDialog";
import { matches, useAssignment } from "../hooks/useHomeroom";
import { assignTeacher } from "../services/homeroomService";

export function Management() {
  const { kelas, tahun, guru, siswa } = useMaster();
  const admin = useHasRole("admin");
  const [sim] = useSim();
  const [query, setQuery] = useState("");
  const [year, setYear] = useState(tahun.find(t => t.aktif)?.nama ?? "");
  const [assigned, setAssigned] = useState("");
  const [filled, setFilled] = useState("");
  const editor = useAssignment();
  const editable = admin && tahun.some(t => t.nama === year && t.aktif);
  const rows = kelas.map(k => {
    const members = siswa.filter(s => s.kelasId === k.id);
    return { ...k, size: members.length, count: members.filter(s => s.siswaInti).length };
  }).filter(k => k.tahun === year && matches(query, k.nama, k.waliKelas ?? "")
    && (!assigned || Boolean(k.waliKelas) === (assigned === "yes"))
    && (!filled || (filled === "full" ? k.count === 4 : filled === "empty" ? !k.count : k.count < 4)));

  function edit(k: Kelas) {
    editor.open({
      title: "Wali Kelas: " + k.nama, current: k.waliKelas,
      candidates: guru.filter(g => g.aktif).map(g => ({ ...g, detail: g.email })),
      save: id => assignTeacher(k.id, id),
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
        options={tahun.map(t => ({ value: t.nama, label: t.nama + (t.aktif ? " (Aktif)" : "") }))} />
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
      <Table rows={rows} columns={columns} query={[year, query, assigned, filled].join("|")} unit="kelas" empty="Kelas tidak ditemukan" />
    </ListState>
    {editor.dialog && <AssignmentDialog {...editor} />}
  </section>;
}
