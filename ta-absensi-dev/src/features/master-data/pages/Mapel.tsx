import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Ban, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { GURU_MAPEL_SAYA, newId, useMaster, type Mapel } from "../data/store";
import {
  ButtonLink,
  Card,
  ConfirmModal,
  DataTable,
  FilterBar,
  FilterSelect,
  FormPageShell,
  ListState,
  NotFound,
  PageHeader,
  Pagination,
  SearchBox,
  StaleBanner,
  StatusBadge,
  ToggleSwitch,
  norm,
  usePaged,
  useSim,
  type Column,
} from "../components/common";

type Action = { kind: "off" | "on" | "del" | "fail"; m: Mapel } | null;

export function MapelList() {
  const { mapel, upsert, remove } = useMaster();
  const [sim] = useSim();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [sf, setSf] = useState("");
  const [act, setAct] = useState<Action>(null);

  const rows = mapel.filter(
    (m) =>
      (!q || norm(m.nama).includes(norm(q)) || norm(m.kode).includes(norm(q))) &&
      (!sf || String(m.aktif) === sf),
  );
  const pg = usePaged(rows, `${q}|${sf}`);
  const done = (msg: string) => {
    toast.show(msg);
    setAct(null);
  };

  const cols: Column<Mapel>[] = [
    { header: "NO", render: () => null },
    { header: "Kode", primary: true, render: (m) => m.kode },
    { header: "Nama", primary: true, render: (m) => m.nama },
    { header: "Status", align: "center", badge: true, render: (m) => <StatusBadge aktif={m.aktif} /> },
    {
      header: "Aksi",
      render: (m) => (
        <div className="md-aksi-group">
          <Link
            to={`/data-master/mata-pelajaran/${m.id}/ubah`}
            className="md-btn md-btn--outline md-btn--sm"
          >
            <Pencil size={13} /> Ubah
          </Link>
          <button
            type="button"
            className="md-btn md-btn--outline md-btn--sm"
            onClick={() => setAct({ kind: m.aktif ? "off" : "on", m })}
          >
            {m.aktif ? <Ban size={13} /> : <CheckCircle2 size={13} className="text-success" />}
            {m.aktif ? "Nonaktifkan" : "Aktifkan"}
          </button>
          {(!m.dipakai || !m.aktif) && (
            <button
              type="button"
              className="md-btn md-btn--icon-danger"
              aria-label={`Hapus ${m.nama}`}
              onClick={() => setAct({ kind: m.dipakai ? "fail" : "del", m })}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="md-page">
      <PageHeader
        title="Daftar Mata Pelajaran"
        action={
          <ButtonLink to="/data-master/mata-pelajaran/tambah" plus>
            Tambah Mata Pelajaran
          </ButtonLink>
        }
      />

      <FilterBar>
        <SearchBox value={q} onChange={setQ} placeholder="Cari kode atau nama mata pelajaran..." />
        <FilterSelect
          label="Status"
          value={sf}
          onChange={setSf}
          options={[
            { value: "true", label: "Aktif" },
            { value: "false", label: "Tidak Aktif" },
          ]}
        />
      </FilterBar>

      <Card>
        <ListState sim={sim} entity="mata pelajaran">
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Mata pelajaran tidak ditemukan" />
          <Pagination
            {...pg}
            total={rows.length}
            shown={pg.slice.length}
            unit="mata pelajaran"
            onPage={pg.setPage}
          />
        </ListState>
      </Card>

      {act && (
        <ConfirmModal
          open
          name={act.m.nama}
          aktif={act.m.aktif}
          confirmTone={act.kind === "on" ? "success" : "danger"}
          confirmIcon={
            act.kind === "del" ? (
              <Trash2 size={14} />
            ) : act.kind === "on" ? (
              <CheckCircle2 size={14} />
            ) : (
              <Ban size={14} />
            )
          }
          onClose={() => setAct(null)}
          title={
            {
              off: "Nonaktifkan Mata Pelajaran?",
              on: "Aktifkan Mata Pelajaran?",
              del: "Hapus Mata Pelajaran?",
              fail: "Hapus Mata Pelajaran?",
            }[act.kind]
          }
          description={
            {
              off: "Data ini akan disembunyikan dari pilihan di fitur lain (Jadwal, Data Siswa), tapi riwayat tetap tersimpan.",
              on: "Mata pelajaran akan muncul kembali di pilihan fitur lain.",
              del: "Penghapusan ini permanen dan tidak bisa dibatalkan.",
              fail: "Mata pelajaran sedang dipakai dan tidak dapat dihapus. Nonaktifkan mata pelajaran ini.",
            }[act.kind]
          }
          confirmLabel={
            {
              off: "Nonaktifkan",
              on: "Aktifkan",
              del: "Hapus Permanen",
              fail: "Nonaktifkan",
            }[act.kind]
          }
          onConfirm={() => {
            if (act.kind === "del") {
              remove("mapel", act.m.id);
              return done("Mata pelajaran berhasil dihapus");
            }
            upsert("mapel", { ...act.m, aktif: act.kind === "on" });
            done("Mata pelajaran berhasil disimpan");
          }}
        />
      )}
    </div>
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

  const {
    register,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: { kode: data?.kode ?? "", nama: data?.nama ?? "", aktif: data?.aktif ?? true },
  });

  if (isEdit && !data) {
    return (
      <NotFound
        text="Mata pelajaran tidak ditemukan"
        to="/data-master/mata-pelajaran"
        back="Daftar Mata Pelajaran"
      />
    );
  }

  const aktifVal = watch("aktif");

  const onSubmit = (v: FormValues) => {
    if (sim === "stale") return;
    if (mapel.some((m) => m.id !== data?.id && norm(m.kode) === norm(v.kode))) {
      return setError("kode", { message: "Kode sudah terdaftar" });
    }
    upsert("mapel", {
      id: data?.id ?? newId("m"),
      dipakai: data?.dipakai ?? false,
      kode: v.kode.trim(),
      nama: v.nama.trim(),
      aktif: v.aktif,
    });
    toast.show("Mata pelajaran berhasil disimpan");
    nav("/data-master/mata-pelajaran");
  };

  return (
    <FormPageShell
      backTo="/data-master/mata-pelajaran"
      title={isEdit ? "Ubah Mata Pelajaran" : "Tambah Mata Pelajaran"}
    >
      {sim === "stale" && isEdit && (
        <div className="mb-3">
          <StaleBanner onReload={() => setSim("")} />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="md-field">
          <label className="md-field__label">
            Kode Mata Pelajaran <span className="md-field__req">*</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: MTK-10"
            className={`md-field__input${errors.kode ? " md-field__input--error" : ""}`}
            {...register("kode")}
          />
          {errors.kode ? (
            <div className="md-field__error">{errors.kode.message}</div>
          ) : (
            <div className="md-field__hint">
              Kode unik mata pelajaran untuk identifikasi jadwal dan kurikulum.
            </div>
          )}
        </div>

        <div className="md-field">
          <label className="md-field__label">
            Nama Mata Pelajaran <span className="md-field__req">*</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: Matematika"
            className={`md-field__input${errors.nama ? " md-field__input--error" : ""}`}
            {...register("nama")}
          />
          {errors.nama && <div className="md-field__error">{errors.nama.message}</div>}
        </div>

        <ToggleSwitch
          label="Status Aktif"
          checked={aktifVal}
          onChange={(next) => setValue("aktif", next)}
        />

        <div className="md-form-actions">
          <button
            type="button"
            className="md-btn md-btn--outline"
            onClick={() => nav("/data-master/mata-pelajaran")}
          >
            Batal
          </button>
          <button type="submit" className="md-btn md-btn--primary">
            Simpan
          </button>
        </div>
      </form>
    </FormPageShell>
  );
}

// Guru mapel: mata pelajaran saya (hanya lihat)
export function MapelSaya() {
  const { mapel } = useMaster();
  const [sim] = useSim();
  const [q, setQ] = useState("");
  const rows = mapel.filter(
    (m) =>
      GURU_MAPEL_SAYA.includes(m.id) &&
      (!q || norm(m.nama).includes(norm(q)) || norm(m.kode).includes(norm(q))),
  );
  const cols: Column<Mapel>[] = [
    { header: "NO", render: () => null },
    { header: "Kode", primary: true, render: (m) => m.kode },
    { header: "Nama", primary: true, render: (m) => m.nama },
  ];

  return (
    <div className="md-page">
      <PageHeader title="Mata Pelajaran" />
      <FilterBar>
        <SearchBox value={q} onChange={setQ} placeholder="Cari kode atau nama mata pelajaran..." />
      </FilterBar>
      <Card>
        <ListState sim={sim} entity="mata pelajaran" emptyText="Belum ada mata pelajaran yang diampu">
          <DataTable columns={cols} rows={rows} empty="Belum ada mata pelajaran yang diampu" />
        </ListState>
      </Card>
    </div>
  );
}
