import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Info } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/Toast";
import { useDummySession } from "@/core/dummy/session";
import {
  KELAS_DIAJAR_SAYA,
  KELAS_SAYA_ID,
  TAHUN_AKTIF,
  newId,
  useMaster,
  type Kelas,
  type Siswa,
} from "../data/store";
import {
  BackLink, ButtonLink, Card, ConfirmModal, DataTable, EmptyBox, FilterBar, FilterSelect, InfoRow,
  ListState, NotFound, PageHeader, Pagination, SearchBox, SimSwitch, StaleBanner, StatusBadge,
  norm, usePaged, useSim, type Column,
} from "../components/common";

export function KelasList() {
  const { kelas, siswa, tahun } = useMaster();
  const canEdit = useDummySession((s) => s.hasRole("admin", "waka_kurikulum"));
  const [sim] = useSim();
  const [q, setQ] = useState("");
  const [tf, setTf] = useState("");
  const [yf, setYf] = useState("");
  const [sf, setSf] = useState("");

  const rows = kelas.filter(
    (k) =>
      (!q || norm(k.nama).includes(norm(q))) &&
      (!tf || String(k.tingkat) === tf) &&
      (!yf || k.tahun === yf) &&
      (!sf || String(k.aktif) === sf),
  );
  const pg = usePaged(rows, `${q}|${tf}|${yf}|${sf}`);
  const count = (id: string) => siswa.filter((s) => s.kelasId === id).length;

  const cols: Column<Kelas>[] = [
    { header: "NO", render: () => null },
    { header: "Nama Kelas", primary: true, render: (k) => k.nama },
    { header: "Tingkat", render: (k) => k.tingkat },
    { header: "Tahun Ajaran", render: (k) => k.tahun },
    { header: "Wali Kelas", render: (k) => k.waliKelas ?? <span className="text-secondary">Belum ditentukan</span> },
    { header: "Jumlah Siswa", render: (k) => `${count(k.id)} Siswa` },
    { header: "Status", badge: true, render: (k) => <StatusBadge aktif={k.aktif} /> },
    {
      header: "Aksi",
      render: (k) => (
        <div className="d-flex flex-wrap gap-1">
          <Link to={`/data-master/kelas/${k.id}`} className="btn btn-sm btn-outline-secondary">Detail</Link>
          {canEdit && <Link to={`/data-master/kelas/${k.id}/ubah`} className="btn btn-sm btn-outline-secondary">Ubah</Link>}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Daftar Kelas"
        subtitle={canEdit ? "Kelola data kelas aktif dan nonaktif" : "Akses lihat-saja untuk daftar kelas"}
        action={
          <>
            <SimSwitch options={["loading", "empty", "error"]} />
            {canEdit && <ButtonLink to="/data-master/kelas/tambah">Tambah Kelas</ButtonLink>}
          </>
        }
      />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Cari nama kelas..." />
          <FilterSelect label="Tingkat" value={tf} onChange={setTf} options={["10", "11", "12"].map((v) => ({ value: v, label: `Tingkat ${v}` }))} />
          <FilterSelect label="Tahun ajaran" value={yf} onChange={setYf} options={tahun.map((t) => ({ value: t.nama, label: t.nama }))} />
          <FilterSelect label="Status" value={sf} onChange={setSf} options={[{ value: "true", label: "Aktif" }, { value: "false", label: "Tidak Aktif" }]} />
        </FilterBar>
        <ListState sim={sim} entity="kelas">
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Kelas tidak ditemukan" />
          <Pagination {...pg} total={rows.length} shown={pg.slice.length} unit="kelas" onPage={pg.setPage} />
        </ListState>
      </Card>
    </>
  );
}

export function KelasDetail({ hideStudents = false, backTo = "/data-master/kelas" }: { hideStudents?: boolean; backTo?: string }) {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { kelas, siswa, upsert, remove } = useMaster();
  const canEdit = useDummySession((s) => s.hasRole("admin", "waka_kurikulum")) && !hideStudents;
  const [modal, setModal] = useState<"off" | "on" | "del" | null>(null);

  const k = kelas.find((x) => x.id === id);
  if (!k) return <NotFound text="Kelas tidak ditemukan" to={backTo} back="Kembali ke Daftar Kelas" />;

  const anggota = siswa.filter((s) => s.kelasId === k.id);
  const cols: Column<Siswa>[] = [
    { header: "NO", render: () => null },
    { header: "Nama", primary: true, render: (s) => s.nama },
    { header: "NISN", render: (s) => s.nisn },
    { header: "Status", badge: true, render: (s) => <StatusBadge aktif={s.aktif} /> },
  ];

  return (
    <>
      <BackLink to={backTo}>Kembali ke Daftar Kelas</BackLink>
      <PageHeader
        title={k.nama}
        action={
          <>
            <StatusBadge aktif={k.aktif} />
            {canEdit && (
              <>
                <ButtonLink to={`/data-master/kelas/${k.id}/ubah`} outline>Ubah</ButtonLink>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setModal(k.aktif ? "off" : "on")}>
                  {k.aktif ? "Nonaktifkan" : "Aktifkan"}
                </button>
                {anggota.length === 0 && (
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setModal("del")}>Hapus</button>
                )}
              </>
            )}
          </>
        }
      />
      <Card className="mb-3">
        <h2 className="h6 fw-bold mb-3">Informasi Kelas</h2>
        <div className="row">
          <div className="col-sm-4"><InfoRow label="Tingkat">{k.tingkat}</InfoRow></div>
          <div className="col-sm-4"><InfoRow label="Tahun Ajaran">{k.tahun}</InfoRow></div>
          <div className="col-sm-4">
            <InfoRow label="Wali Kelas" hint="Diatur di Manajemen Wali Kelas">
              {k.waliKelas ?? "Belum ditentukan"}
            </InfoRow>
          </div>
        </div>
      </Card>
      {!hideStudents && (
        <Card>
          <h2 className="h6 fw-bold mb-3">Daftar Siswa ({anggota.length})</h2>
          <DataTable columns={cols} rows={anggota} empty="Belum ada siswa di kelas ini" />
        </Card>
      )}
      {modal && (
        <ConfirmModal
          open
          name={k.nama}
          aktif={k.aktif}
          title={modal === "del" ? "Hapus Kelas Permanen?" : modal === "off" ? "Nonaktifkan Kelas?" : "Aktifkan Kelas?"}
          description={
            modal === "del"
              ? "Kelas kosong ini akan dihapus permanen dan tidak dapat dikembalikan."
              : modal === "off"
                ? "Kelas nonaktif tidak dapat dipilih saat menempatkan siswa baru."
                : "Kelas akan kembali aktif dan tersedia untuk penempatan siswa."
          }
          confirmLabel={modal === "del" ? "Hapus Permanen" : modal === "off" ? "Nonaktifkan" : "Aktifkan"}
          onClose={() => setModal(null)}
          onConfirm={() => {
            if (modal === "del") {
              remove("kelas", k.id);
              toast.show("Kelas berhasil dihapus");
              nav("/data-master/kelas");
            } else {
              upsert("kelas", { ...k, aktif: modal === "on" });
              toast.show("Kelas berhasil disimpan");
              setModal(null);
            }
          }}
        />
      )}
    </>
  );
}

const schema = z.object({
  nama: z.string().trim().min(1, "Nama kelas wajib diisi"),
  tingkat: z.string().min(1, "Tingkat wajib dipilih"),
  aktif: z.boolean(),
});
type FormVal = z.infer<typeof schema>;

export function KelasForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const [sim, setSim] = useSim();
  const { kelas, upsert } = useMaster();
  const existing = id ? kelas.find((k) => k.id === id) : undefined;

  const { register, handleSubmit, setError, formState: { errors } } = useForm<FormVal>({
    resolver: zodResolver(schema),
    defaultValues: existing
      ? { nama: existing.nama, tingkat: String(existing.tingkat), aktif: existing.aktif }
      : { nama: "", tingkat: "", aktif: true },
  });

  if (id && !existing) return <NotFound text="Kelas tidak ditemukan" to="/data-master/kelas" back="Kembali ke Daftar Kelas" />;

  const onSubmit = (v: FormVal) => {
    if (sim === "stale") return;
    if (kelas.some((k) => k.id !== id && norm(k.nama) === norm(v.nama))) {
      setError("nama", { message: "Nama kelas sudah digunakan pada tahun ajaran aktif" });
      return;
    }
    upsert("kelas", {
      id: existing?.id ?? newId("k"),
      nama: v.nama,
      tingkat: Number(v.tingkat),
      tahun: existing?.tahun ?? TAHUN_AKTIF,
      waliKelas: existing?.waliKelas ?? null,
      aktif: v.aktif,
    });
    toast.show("Kelas berhasil disimpan");
    nav("/data-master/kelas");
  };

  return (
    <>
      <BackLink to="/data-master/kelas">Kembali ke Daftar Kelas</BackLink>
      <PageHeader
        title={existing ? "Ubah Kelas" : "Tambah Kelas"}
        action={existing ? <SimSwitch options={["stale"]} /> : undefined}
      />
      <Card>
        {sim === "stale" && <StaleBanner onReload={() => setSim("")} />}
        <form onSubmit={handleSubmit(onSubmit)} style={{ maxWidth: 520 }} noValidate>
          <Input label="Nama Kelas" placeholder="Contoh: XI RPL 1" error={errors.nama?.message} {...register("nama")} />
          <Select
            label="Tingkat"
            placeholder="Pilih tingkat"
            error={errors.tingkat?.message}
            options={["10", "11", "12"].map((t) => ({ value: t, label: `Tingkat ${t}` }))}
            {...register("tingkat")}
          />
          <div className="form-check form-switch mb-3">
            <input className="form-check-input" type="checkbox" id="kelas-aktif" {...register("aktif")} />
            <label className="form-check-label small" htmlFor="kelas-aktif">Status Aktif</label>
          </div>
          <div className="d-flex gap-2" style={{ maxWidth: 280 }}>
            <Button type="button" variant="outline" onClick={() => nav("/data-master/kelas")}>Batal</Button>
            <Button type="submit" disabled={sim === "stale"}>Simpan</Button>
          </div>
        </form>
      </Card>
    </>
  );
}

// ---------- Peran terbatas: Guru Mapel, Wali Kelas, Siswa ----------
export function KelasDiajar() {
  const { kelas, siswa } = useMaster();
  const [sim] = useSim();
  const [q, setQ] = useState("");
  const rows = kelas.filter((k) => KELAS_DIAJAR_SAYA.includes(k.id) && (!q || norm(k.nama).includes(norm(q))));
  const cols: Column<Kelas>[] = [
    { header: "Nama Kelas", primary: true, render: (k) => k.nama },
    { header: "Tingkat", render: (k) => k.tingkat },
    { header: "Tahun Ajaran", render: (k) => k.tahun },
    { header: "Wali Kelas", render: (k) => k.waliKelas ?? "—" },
    { header: "Jumlah Siswa", render: (k) => `${siswa.filter((s) => s.kelasId === k.id).length} Siswa` },
    { header: "Status", badge: true, render: (k) => <StatusBadge aktif={k.aktif} /> },
    { header: "Aksi", render: (k) => <Link to={`/kelas-diajar/${k.id}`} className="btn btn-sm btn-outline-secondary">Detail</Link> },
  ];
  return (
    <>
      <PageHeader title="Kelas yang Diajar" action={<SimSwitch options={["loading", "empty", "error"]} />} />
      <Card>
        <FilterBar><SearchBox value={q} onChange={setQ} placeholder="Cari nama kelas..." /></FilterBar>
        <ListState sim={sim} entity="kelas" emptyText="Belum ada kelas yang diajar">
          <DataTable columns={cols} rows={rows} empty="Kelas tidak ditemukan" />
        </ListState>
      </Card>
    </>
  );
}

export function KelasSaya() {
  const { kelas, siswa } = useMaster();
  const [sim] = useSim();
  const isWali = useDummySession((s) => s.hasRole("wali_kelas"));
  const k = kelas.find((x) => x.id === KELAS_SAYA_ID);
  const anggota = siswa.filter((s) => s.kelasId === KELAS_SAYA_ID);
  const cols: Column<Siswa>[] = [
    { header: "NO", render: () => null },
    { header: "Nama", primary: true, render: (s) => s.nama },
    ...(isWali ? [{ header: "NISN", render: (s: Siswa) => s.nisn }, { header: "Status", badge: true, render: (s: Siswa) => <StatusBadge aktif={s.aktif} /> }] : []),
  ];

  return (
    <>
      <PageHeader title="Kelas Saya" action={<SimSwitch options={["loading", "empty", "error"]} />} />
      <ListState
        sim={sim}
        entity="kelas"
        emptyText={isWali ? "Anda belum ditugaskan sebagai wali kelas" : "Anda belum terdaftar di kelas manapun"}
      >
        {!k ? (
          <EmptyBox title="Kelas tidak ditemukan" />
        ) : (
          <>
            <Card className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 fw-bold mb-0">{k.nama} — Informasi Kelas</h2>
                <StatusBadge aktif={k.aktif} />
              </div>
              <div className="row">
                <div className="col-sm-4"><InfoRow label="Tingkat">{k.tingkat}</InfoRow></div>
                <div className="col-sm-4"><InfoRow label="Tahun Ajaran">{k.tahun}</InfoRow></div>
                <div className="col-sm-4"><InfoRow label="Wali Kelas" hint="Diatur di Manajemen Wali Kelas">{k.waliKelas ?? "—"}</InfoRow></div>
              </div>
            </Card>
            <Card>
              <h2 className="h6 fw-bold mb-3">{isWali ? `Anggota Kelas (${anggota.length})` : `Teman Sekelas (${anggota.length})`}</h2>
              <DataTable columns={cols} rows={anggota} empty="Belum ada siswa di kelas ini" />
            </Card>
          </>
        )}
      </ListState>
    </>
  );
}

export function SiswaKelasSaya() {
  const { siswa, kelas } = useMaster();
  const [sim] = useSim();
  const [q, setQ] = useState("");
  const k = kelas.find((x) => x.id === KELAS_SAYA_ID);
  const rows = siswa.filter((s) => s.kelasId === KELAS_SAYA_ID && (!q || norm(s.nama).includes(norm(q)) || s.nisn.includes(q)));
  const pg = usePaged(rows, q);
  const cols: Column<Siswa>[] = [
    { header: "NO", render: () => null },
    { header: "Nama", primary: true, render: (s) => s.nama },
    { header: "NISN", render: (s) => s.nisn },
    { header: "Status", badge: true, render: (s) => <StatusBadge aktif={s.aktif} /> },
  ];
  return (
    <>
      <PageHeader title={`Siswa Kelas ${k?.nama ?? ""}`} action={<SimSwitch options={["loading", "empty", "error"]} />} />
      <Alert variant="info" icon={<Info size={16} />} className="small">
        Akses lihat-saja untuk daftar siswa di kelas perwalian Anda.
      </Alert>
      <Card>
        <FilterBar><SearchBox value={q} onChange={setQ} placeholder="Cari nama atau NISN..." /></FilterBar>
        <ListState sim={sim} entity="siswa" emptyText="Belum ada siswa di kelas Anda">
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Siswa tidak ditemukan" />
          <Pagination {...pg} total={rows.length} shown={pg.slice.length} unit="siswa" onPage={pg.setPage} />
        </ListState>
      </Card>
    </>
  );
}
