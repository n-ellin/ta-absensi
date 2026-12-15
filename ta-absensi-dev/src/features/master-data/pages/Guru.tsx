import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Info, X } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/Toast";
import { AKUN_GURU, newId, useMaster, type Guru, type Mapel } from "../data/store";
import {
  BackLink, ButtonLink, Card, DataTable, FilterBar, FilterSelect, ListState, NotFound, PageHeader, Pagination,
  SearchBox, SimSwitch, StaleBanner, norm, useSim, usePaged, type Column,
} from "../components/common";

export function GuruList() {
  const { guru, mapel } = useMaster();
  const [sim] = useSim();
  const [q, setQ] = useState("");
  const [mf, setMf] = useState("");
  const rows = guru.filter((g) => (!q || norm(g.nama).includes(norm(q)) || g.nip.includes(q)) && (!mf || g.mapelIds.includes(mf)));
  const pg = usePaged(rows, `${q}|${mf}`);
  const cols: Column<Guru>[] = [
    { header: "NO", render: () => null },
    { header: "Nama", primary: true, render: (g) => g.nama },
    { header: "NIP", render: (g) => g.nip },
    { header: "Mata Pelajaran Diampu", render: (g) => g.mapelIds.map((m) => mapel.find((x) => x.id === m)?.nama).filter(Boolean).join(", ") },
    { header: "Status", badge: true, render: () => <span className="badge rounded-pill" style={{ background: "var(--color-success-bg)", color: "var(--color-success)" }}>Aktif</span> },
    { header: "Aksi", render: (g) => <Link to={`/data-master/guru/${g.id}/ubah`} className="btn btn-sm btn-outline-secondary">Ubah</Link> },
  ];
  return (
    <>
      <PageHeader title="Daftar Guru" action={<><SimSwitch options={["loading", "empty", "error"]} /><ButtonLink to="/data-master/guru/tambah">Tambah Data Guru</ButtonLink></>} />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Cari nama atau NIP…" />
          <FilterSelect label="Mata Pelajaran" value={mf} onChange={setMf} options={mapel.map((m) => ({ value: m.id, label: m.nama }))} />
        </FilterBar>
        <ListState sim={sim} entity="guru" emptyText="Data guru tidak ditemukan">
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Data guru tidak ditemukan" />
          <Pagination {...pg} total={rows.length} shown={pg.slice.length} unit="guru" onPage={pg.setPage} />
        </ListState>
      </Card>
    </>
  );
}

const schema = z.object({
  akunId: z.string().optional(),
  nip: z.string().trim().min(1, "NIP wajib diisi"),
  mapelIds: z.array(z.string()).min(1, "Pilih minimal 1 mata pelajaran"),
});
type FormValues = z.infer<typeof schema>;

export function GuruForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const { guru, mapel, upsert } = useMaster();
  const [sim, setSim] = useSim();
  const toast = useToast();
  const nav = useNavigate();
  const data = guru.find((g) => g.id === id);
  const { register, handleSubmit, setError, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: { akunId: "", nip: data?.nip ?? "", mapelIds: data?.mapelIds ?? [] },
  });
  const selected = watch("mapelIds");
  const akun = AKUN_GURU.filter((a) => !guru.some((g) => g.email === a.email));
  if (isEdit && !data) return <NotFound text="Data guru tidak ditemukan" to="/data-master/guru" back="Daftar Guru" />;
  const noAccount = !isEdit && (sim === "noaccount" || akun.length === 0);

  const onSubmit = (v: FormValues) => {
    if (sim === "stale") return;
    if (!isEdit && !v.akunId) return setError("akunId", { message: "Pilih akun guru terlebih dahulu" });
    if (guru.some((g) => g.id !== data?.id && g.nip === v.nip)) return setError("nip", { message: "NIP sudah terdaftar" });
    if (v.mapelIds.some((m) => !mapel.find((x) => x.id === m)?.aktif))
      return setError("mapelIds", { message: "Mata pelajaran tidak aktif, tidak dapat dipilih" });
    const a = AKUN_GURU.find((x) => x.id === v.akunId);
    upsert("guru", data ? { ...data, nip: v.nip, mapelIds: v.mapelIds } : { id: newId("g"), nama: a?.nama ?? "", email: a?.email ?? "", nip: v.nip, mapelIds: v.mapelIds, aktif: true });
    toast.show("Data guru berhasil disimpan");
    nav("/data-master/guru");
  };
  const add = (m: string) => m && !selected.includes(m) && setValue("mapelIds", [...selected, m], { shouldValidate: true });

  return (
    <>
      <BackLink to="/data-master/guru">Kembali</BackLink>
      <PageHeader title={isEdit ? `Ubah Data Guru — ${data?.nama}` : "Tambah Data Guru"} action={<SimSwitch options={isEdit ? ["stale"] : ["noaccount"]} />} />
      {sim === "stale" && isEdit && <StaleBanner onReload={() => setSim("")} />}
      <Card>
        {noAccount && <Alert variant="info" icon={<Info size={18} />}>Belum ada akun Guru Mata Pelajaran yang tersedia. Minta Admin menambahkannya lewat Manajemen Akun.</Alert>}
        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ maxWidth: 560 }}>
          {isEdit ? (
            <>
              <Input label="Nama" locked value={data?.nama} onChange={() => undefined} helperText="Diubah lewat Manajemen Akun" />
              <Input label="Email" locked value={data?.email} onChange={() => undefined} helperText="Diubah lewat Manajemen Akun" />
            </>
          ) : (
            <Select label="Pilih Akun Guru *" placeholder="Pilih akun guru" disabled={noAccount} error={errors.akunId?.message} options={akun.map((a) => ({ value: a.id, label: a.nama }))} {...register("akunId")} />
          )}
          <Input label="NIP *" placeholder="Masukkan NIP" inputMode="numeric" error={errors.nip?.message} {...register("nip")} />
          <Select label="Mata Pelajaran *" placeholder="Pilih mata pelajaran" value="" onChange={(e) => add(e.target.value)} error={errors.mapelIds?.message} options={mapel.filter((m: Mapel) => !selected.includes(m.id)).map((m) => ({ value: m.id, label: m.aktif ? m.nama : `${m.nama} (tidak aktif)` }))} />
          <div className="d-flex flex-wrap gap-2 mb-3">
            {selected.map((m) => (
              <span key={m} className="badge text-bg-light border d-inline-flex align-items-center gap-1 fw-medium">
                {mapel.find((x) => x.id === m)?.nama}
                <button type="button" className="btn p-0 border-0" aria-label="Hapus mata pelajaran" onClick={() => setValue("mapelIds", selected.filter((x) => x !== m), { shouldValidate: true })}><X size={12} /></button>
              </span>
            ))}
          </div>
          <div className="d-flex gap-2 justify-content-end">
            <div style={{ width: 120 }}><Button type="button" variant="outline" onClick={() => nav("/data-master/guru")}>Batal</Button></div>
            <div style={{ width: 120 }}><Button type="submit" disabled={noAccount}>Simpan</Button></div>
          </div>
        </form>
      </Card>
    </>
  );
}

export const GuruDetailRedirect = () => <Navigate to="ubah" replace />;
