import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { GURU_MAPEL_SAYA, newId, useMaster, type Mapel } from "../data/store";
import {
  BackLink, ButtonLink, Card, ConfirmModal, DataTable, FilterBar, FilterSelect, ListState, NotFound, PageHeader,
  Pagination, SearchBox, SimSwitch, StaleBanner, StatusBadge, norm, useSim, usePaged, type Column,
} from "../components/common";

type Action = { kind: "off" | "on" | "del" | "fail"; m: Mapel } | null;

export function MapelList() {
  const { mapel, upsert, remove } = useMaster();
  const [sim] = useSim();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [sf, setSf] = useState("");
  const [act, setAct] = useState<Action>(null);
  const rows = mapel.filter((m) => (!q || norm(m.nama).includes(norm(q)) || norm(m.kode).includes(norm(q))) && (!sf || String(m.aktif) === sf));
  const pg = usePaged(rows, `${q}|${sf}`);
  const done = (msg: string) => { toast.show(msg); setAct(null); };
  const btn = "btn btn-sm btn-outline-secondary";
  const cols: Column<Mapel>[] = [
    { header: "NO", render: () => null },
    { header: "Kode", render: (m) => m.kode },
    { header: "Nama", primary: true, render: (m) => m.nama },
    { header: "Status", badge: true, render: (m) => <StatusBadge aktif={m.aktif} /> },
    {
      header: "Aksi",
      render: (m) => (
        <div className="d-flex flex-wrap gap-1">
          <Link to={`/data-master/mapel/${m.id}/ubah`} className={btn}>Ubah</Link>
          <button type="button" className={btn} onClick={() => setAct({ kind: m.aktif ? "off" : "on", m })}>{m.aktif ? "Nonaktifkan" : "Aktifkan"}</button>
          <button type="button" className={btn} onClick={() => setAct({ kind: m.dipakai ? "fail" : "del", m })}>Hapus</button>
        </div>
      ),
    },
  ];
  return (
    <>
      <PageHeader title="Daftar Mata Pelajaran" action={<><SimSwitch options={["loading", "empty", "error"]} /><ButtonLink to="/data-master/mapel/tambah">Tambah Mata Pelajaran</ButtonLink></>} />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Cari kode atau nama mata pelajaran…" />
          <FilterSelect label="Status" value={sf} onChange={setSf} options={[{ value: "true", label: "Aktif" }, { value: "false", label: "Tidak Aktif" }]} />
        </FilterBar>
        <ListState sim={sim} entity="mata pelajaran">
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Mata pelajaran tidak ditemukan" />
          <Pagination {...pg} total={rows.length} shown={pg.slice.length} unit="mata pelajaran" onPage={pg.setPage} />
        </ListState>
      </Card>
      {act && (
        <ConfirmModal
          open
          name={act.m.nama}
          aktif={act.m.aktif}
          onClose={() => setAct(null)}
          title={{ off: "Nonaktifkan Mata Pelajaran?", on: "Aktifkan Mata Pelajaran?", del: "Hapus Mata Pelajaran?", fail: "Hapus Mata Pelajaran?" }[act.kind]}
          description={{
            off: "Data ini akan disembunyikan dari pilihan di fitur lain (Jadwal, Data Siswa), tapi riwayat tetap tersimpan.",
            on: "Mata pelajaran akan muncul kembali di pilihan fitur lain.",
            del: "Penghapusan ini permanen dan tidak bisa dibatalkan.",
            fail: "Mata pelajaran sedang dipakai dan tidak dapat dihapus. Nonaktifkan mata pelajaran ini.",
          }[act.kind]}
          confirmLabel={{ off: "Nonaktifkan", on: "Aktifkan", del: "Hapus Permanen", fail: "Nonaktifkan" }[act.kind]}
          onConfirm={() => {
            if (act.kind === "del") { remove("mapel", act.m.id); return done("Mata pelajaran berhasil dihapus"); }
            upsert("mapel", { ...act.m, aktif: act.kind === "on" });
            done("Mata pelajaran berhasil disimpan");
          }}
        />
      )}
    </>
  );
}

const schema = z.object({
  kode: z.string().trim().min(1, "Kode wajib diisi"),
  nama: z.string().trim().min(1, "Nama wajib diisi"),
  aktif: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

export function MapelForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const { mapel, upsert } = useMaster();
  const [sim, setSim] = useSim();
  const toast = useToast();
  const nav = useNavigate();
  const data = mapel.find((m) => m.id === id);
  const { register, handleSubmit, setError, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: { kode: data?.kode ?? "", nama: data?.nama ?? "", aktif: data?.aktif ?? true },
  });
  if (isEdit && !data) return <NotFound text="Mata pelajaran tidak ditemukan" to="/data-master/mapel" back="Daftar Mata Pelajaran" />;
  const onSubmit = (v: FormValues) => {
    if (sim === "stale") return;
    if (mapel.some((m) => m.id !== data?.id && norm(m.kode) === norm(v.kode))) return setError("kode", { message: "Kode sudah terdaftar" });
    upsert("mapel", { id: data?.id ?? newId("m"), dipakai: data?.dipakai ?? false, kode: v.kode.trim(), nama: v.nama.trim(), aktif: v.aktif });
    toast.show("Mata pelajaran berhasil disimpan");
    nav("/data-master/mapel");
  };
  return (
    <>
      <BackLink to="/data-master/mapel">Kembali</BackLink>
      <PageHeader title={isEdit ? "Ubah Mata Pelajaran" : "Tambah Mata Pelajaran"} action={isEdit ? <SimSwitch options={["stale"]} /> : undefined} />
      {sim === "stale" && isEdit && <StaleBanner onReload={() => setSim("")} />}
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ maxWidth: 560 }}>
          <Input label="Kode Mata Pelajaran *" placeholder="Contoh: MTK-10" error={errors.kode?.message} helperText="Kode unik mata pelajaran untuk identifikasi jadwal dan kurikulum." {...register("kode")} />
          <Input label="Nama Mata Pelajaran *" placeholder="Contoh: Matematika" error={errors.nama?.message} {...register("nama")} />
          <div className="form-check form-switch mb-4">
            <input className="form-check-input" type="checkbox" role="switch" id="mapel-aktif" {...register("aktif")} />
            <label className="form-check-label small fw-semibold" htmlFor="mapel-aktif">Status Aktif</label>
          </div>
          <div className="d-flex gap-2 justify-content-end">
            <div style={{ width: 120 }}><Button type="button" variant="outline" onClick={() => nav("/data-master/mapel")}>Batal</Button></div>
            <div style={{ width: 120 }}><Button type="submit">Simpan</Button></div>
          </div>
        </form>
      </Card>
    </>
  );
}

// Guru mapel: mata pelajaran saya (hanya lihat)
export function MapelSaya() {
  const { mapel } = useMaster();
  const [sim] = useSim();
  const [q, setQ] = useState("");
  const rows = mapel.filter((m) => GURU_MAPEL_SAYA.includes(m.id) && (!q || norm(m.nama).includes(norm(q)) || norm(m.kode).includes(norm(q))));
  const cols: Column<Mapel>[] = [
    { header: "NO", render: () => null },
    { header: "Kode", render: (m) => m.kode },
    { header: "Nama", primary: true, render: (m) => m.nama },
  ];
  return (
    <>
      <PageHeader title="Mata Pelajaran" action={<SimSwitch options={["loading", "empty", "error"]} />} />
      <Card>
        <FilterBar><SearchBox value={q} onChange={setQ} placeholder="Cari kode atau nama mata pelajaran…" /></FilterBar>
        <ListState sim={sim} entity="mata pelajaran" emptyText="Belum ada mata pelajaran yang diampu">
          <DataTable columns={cols} rows={rows} empty="Belum ada mata pelajaran yang diampu" />
        </ListState>
      </Card>
    </>
  );
}
