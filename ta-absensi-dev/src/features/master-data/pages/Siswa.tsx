import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Info, TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/Toast";
import { useDummySession } from "@/core/dummy/session";
import { kelasNama, useMaster } from "../data/store";
import {
  BackLink, Card, DataTable, FilterBar, FilterSelect, ListState, NotFound, PageHeader, Pagination, SearchBox,
  SimSwitch, StaleBanner, StatusBadge, norm, useSim, usePaged, type Column,
} from "../components/common";
import type { Siswa } from "../data/store";

export function SiswaList() {
  const { siswa, kelas } = useMaster();
  const canWrite = useDummySession((s) => s.hasRole("admin", "waka_kurikulum"));
  const [sim] = useSim();
  const [q, setQ] = useState("");
  const [kf, setKf] = useState("");
  const [sf, setSf] = useState("");
  const rows = siswa.filter(
    (s) =>
      (!q || norm(s.nama).includes(norm(q)) || s.nisn.includes(q)) &&
      (!kf || (kf === "none" ? s.kelasId === null : s.kelasId === kf)) &&
      (!sf || String(s.aktif) === sf),
  );
  const pg = usePaged(rows, `${q}|${kf}|${sf}`);
  const cols: Column<Siswa>[] = [
    { header: "NO", render: () => null },
    { header: "Nama", primary: true, render: (s) => s.nama },
    { header: "NISN", render: (s) => s.nisn },
    { header: "Kelas", render: (s) => kelasNama(kelas, s.kelasId) },
    { header: "Status", badge: true, render: (s) => <StatusBadge aktif={s.aktif} /> },
    { header: "Aksi", render: (s) => <Link to={`/data-master/siswa/${s.id}`} className="btn btn-sm btn-outline-secondary">Detail</Link> },
  ];
  return (
    <>
      <PageHeader
        title="Daftar Siswa"
        subtitle={canWrite ? "Data siswa baru muncul otomatis saat siswa mendaftar" : "Mode lihat saja"}
        action={<SimSwitch options={["loading", "empty", "error"]} />}
      />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Cari nama atau NISN..." />
          <FilterSelect label="Kelas" value={kf} onChange={setKf} options={[{ value: "none", label: "Tanpa Kelas" }, ...kelas.map((k) => ({ value: k.id, label: k.nama }))]} />
          <FilterSelect label="Status" value={sf} onChange={setSf} options={[{ value: "true", label: "Aktif" }, { value: "false", label: "Tidak Aktif" }]} />
        </FilterBar>
        <ListState sim={sim} entity="siswa">
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Siswa tidak ditemukan" />
          <Pagination {...pg} total={rows.length} shown={pg.slice.length} unit="siswa" onPage={pg.setPage} />
        </ListState>
      </Card>
    </>
  );
}

const schema = z.object({
  nama: z.string().trim().min(1, "Nama lengkap wajib diisi"),
  nisn: z.string().trim().min(1, "NISN wajib diisi").regex(/^\d{10}$/, "NISN harus 10 digit angka"),
  kelasId: z.string(),
});
type FormValues = z.infer<typeof schema>;

export function SiswaDetail({ edit }: { edit: boolean }) {
  const { id } = useParams();
  const { siswa, kelas, upsert } = useMaster();
  const canWrite = useDummySession((s) => s.hasRole("admin", "waka_kurikulum"));
  const [sim, setSim] = useSim();
  const toast = useToast();
  const nav = useNavigate();
  const data = siswa.find((s) => s.id === id);
  const editing = edit && canWrite;
  const { register, handleSubmit, setError, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: data && { nama: data.nama, nisn: data.nisn, kelasId: data.kelasId ?? "" },
  });
  if (sim === "loading") return <ListState sim="loading" entity="siswa"><></></ListState>;
  if (!data || sim === "empty") return <NotFound text="Data siswa tidak ditemukan" to="/data-master/siswa" back="Daftar Siswa" />;
  const kelasId = watch("kelasId");
  const kelasChanged = (kelasId || null) !== data.kelasId;
  const options = [{ value: "", label: "Tanpa Kelas" }, ...kelas.filter((k) => k.aktif || k.id === data.kelasId).map((k) => ({ value: k.id, label: k.nama }))];

  const onSubmit = (v: FormValues) => {
    if (sim === "stale") return;
    if (siswa.some((s) => s.id !== data.id && s.nisn === v.nisn)) return setError("nisn", { message: "NISN sudah terdaftar" });
    upsert("siswa", { ...data, nama: v.nama.trim(), nisn: v.nisn, kelasId: v.kelasId || null, siswaInti: kelasChanged ? false : data.siswaInti });
    toast.show("Data siswa berhasil diperbarui");
    nav("/data-master/siswa");
  };

  return (
    <>
      <BackLink to="/data-master/siswa">Daftar Siswa</BackLink>
      <PageHeader
        title={data.nama}
        action={
          <>
            <StatusBadge aktif={data.aktif} />
            <span className="small text-secondary">(Diatur di Manajemen akun)</span>
            {canWrite && !editing && <Link to={`/data-master/siswa/${data.id}/ubah`} className="btn btn-dark btn-sm">Edit Data Siswa</Link>}
            {editing && <SimSwitch options={["stale"]} />}
          </>
        }
      />
      {sim === "stale" && editing && <StaleBanner onReload={() => setSim("")} />}
      <Card>
        <h2 className="h6 fw-bold mb-0">Data Siswa</h2>
        <p className="small text-secondary">Informasi identitas dan penempatan rombel kelas vokasi · Semester Ganjil 2026/2027</p>
        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ maxWidth: 560 }}>
          <Input label={editing ? "Nama Lengkap *" : "Nama Lengkap"} disabled={!editing} error={errors.nama?.message} helperText="Perubahan nama akan tersinkron ke akun dan tampil di seluruh sistem" {...register("nama")} />
          <Input label={editing ? "NISN *" : "NISN"} disabled={!editing} inputMode="numeric" error={errors.nisn?.message} {...register("nisn")} />
          <Select label={editing ? "Kelas / Rombongan Belajar *" : "Kelas"} disabled={!editing} options={options} {...register("kelasId")} />
          <Input label="Surel Akun Institusi" locked value={data.email} readOnly onChange={() => undefined} helperText="Tidak dapat diubah di sini" />
          {data.kelasId === null && !kelasId && (
            <Alert variant="info" icon={<Info size={18} />}>Siswa tanpa kelas akan dinonaktifkan otomatis oleh sistem jika tetap tanpa kelas selama 1 bulan.</Alert>
          )}
          {editing && data.siswaInti && kelasChanged && (
            <Alert variant="warning" icon={<TriangleAlert size={18} />}>Mengubah atau mengosongkan kelas siswa ini akan otomatis mencabut posisi & peran Siswa Inti (Pengurus Kelas) yang sedang dipegang.</Alert>
          )}
          <p className="small text-secondary">Terakhir diperbarui: {data.updatedAt}</p>
          {editing && (
            <div className="d-flex gap-2 justify-content-end">
              <div style={{ width: 120 }}><Button type="button" variant="outline" onClick={() => nav(`/data-master/siswa/${data.id}`)}>Batal</Button></div>
              <div style={{ width: 120 }}><Button type="submit">Simpan</Button></div>
            </div>
          )}
        </form>
      </Card>
    </>
  );
}
