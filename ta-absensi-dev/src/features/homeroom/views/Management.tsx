import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { StateBox } from "@/components/ui/StateBox";
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Archive, CircleAlert, LockKeyhole, Pencil, UserPlus } from "lucide-react";
import { useHasRole } from "@/core/dummy/session";
import { useData } from "@/features/reporting/shared";
import { useAuthStore } from "@/core/store/authStore";
import { useMaster } from "@/features/master-data/data/store";
import { ListState, SearchBox, useSim, type Column } from "@/features/master-data/components/common";
import { Notice, Person, Progress, Table } from "../components/Shared";
import { AssignmentDialog } from "../components/AssignmentDialog";
import { matches, useAssignment } from "../hooks/useHomeroom";
import { assignTeacher, fetchHomerooms, reloadMaster, type HomeroomRow } from "../services/homeroomService";

export function Management() {
  const { kelas, tahun, siswa } = useMaster();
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
  const yearActive = years.some(t => t.nama === year && t.aktif);
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const yearId = years.find(t => t.nama === year)?.id;
  const load = useCallback((signal: AbortSignal) => fetchHomerooms(yearId ?? 0, signal), [yearId]);
  const overview = useData(load, !demo && !!yearId);
  const all: HomeroomRow[] = demo ? kelas.filter(k => k.tahun === year).map(k => {
    const members = siswa.filter(s => s.kelasId === k.id);
    return { ...k, wali: k.waliKelas ? { id: k.waliUserId ?? "", nama: k.waliKelas, detail: "" } : undefined, size: members.length, count: members.filter(s => s.siswaInti).length };
  }) : overview.data ?? [];
  const rows = all.filter(k => matches(query, k.nama, k.waliKelas ?? "")
    && (!assigned || Boolean(k.waliKelas) === (assigned === "yes"))
    && (!filled || (filled === "full" ? k.count === 4 : filled === "empty" ? !k.count : k.count < 4)));

  function edit(k: HomeroomRow) {
    editor.open({
      title: "Wali Kelas", kelas: k.nama, holder: k.wali,
      save: async pick => {
        await assignTeacher(k.id, pick);
        overview.retry();
      },
      reload: () => {
        void reloadMaster();
        overview.retry();
      },
    });
  }

  function resetFilters() {
    setQuery("");
    setAssigned("");
    setFilled("");
  }

  const columns: Column<typeof rows[number]>[] = [
    { header: "Kelas", primary: true, render: k => <span className="hr-line">{k.nama}
      {admin && !yearActive && <span className="hr-pill hr-readonly"><Archive size={12} aria-hidden="true" /> TA Tidak Aktif — Hanya Baca</span>}
    </span> },
    { header: "Wali Kelas", render: k => k.waliKelas ? <Person name={k.waliKelas} /> :
      <span className="hr-pill hr-warn"><CircleAlert size={12} aria-hidden="true" /> Belum Ditugaskan</span> },
    { header: "Jumlah Anggota", render: k => k.size },
    { header: "Siswa Inti Terisi", render: k => <Progress count={k.count} /> },
  ];
  if (admin) columns.push({ header: "Aksi", render: k => {
    const locked = !yearActive ? "Kelas tahun ajaran nonaktif bersifat historis dan tidak dapat diubah" : !k.aktif ? "Kelas tidak aktif" : undefined;
    const Icon = locked ? LockKeyhole : k.waliKelas ? Pencil : UserPlus;
    return <span title={locked}>
      <Button variant="custom" className="md-btn md-btn--outline md-btn--sm" disabled={!!locked} onClick={() => edit(k)}>
        <Icon size={14} /> {k.waliKelas ? "Ubah" : "Tetapkan"}
      </Button>
    </span>;
  } });

  return <section className="md-page hr-page hr-management">
    <header><h1>Manajemen Wali Kelas {!admin && <span className="hr-pill"><LockKeyhole size={12} /> Hanya lihat</span>}</h1>
      <p>{admin ? "Kelola Wali Kelas untuk setiap kelas tahun ajaran aktif." : "Pantau Wali Kelas dan kelengkapan Siswa Inti semua kelas."}</p>
    </header>
    <div className="md-tabs">
      <Link className="md-tab" to="/data-master/kelas">Data Kelas</Link>
      <span className="md-tab is-active">Wali Kelas</span>
    </div>
    <div className="hr-box hr-filters">
      <SearchBox value={query} onChange={setQuery} placeholder="Cari kelas atau wali kelas" />
      <Dropdown variant="filter" filterLabel={admin ? "TA" : "Tahun Ajaran"} value={year} onChange={setYear}
        options={years.map(t => ({ value: t.nama, label: t.nama + (t.aktif ? " (Aktif)" : " (Tidak Aktif)") }))} />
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
      {overview.error ? <Notice kind="error" title="Data kelas tidak dapat dimuat" hint="Terjadi kesalahan saat mengambil daftar kelas. Periksa koneksi Anda lalu coba lagi." action="Coba lagi" onAction={overview.retry} />
        : !demo && yearId && !overview.data ? <StateBox kind="loading" />
        : !rows.length ? <Notice title="Tidak ada kelas yang cocok dengan filter ini" hint="Ubah atau atur ulang filter untuk melihat kelas lainnya." action="Atur ulang filter" onAction={resetFilters} />
        : <Table rows={rows} columns={columns} query={[year, query, assigned, filled].join("|")} unit="kelas" empty="" />}
    </ListState>
    {editor.dialog && <AssignmentDialog {...editor} />}
  </section>;
}
