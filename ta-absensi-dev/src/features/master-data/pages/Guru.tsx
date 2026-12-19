import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, Pencil, Plus, X } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { AKUN_GURU, newId, useMaster, type Guru, type Mapel } from "../data/store";
import {
  ButtonLink,
  Card,
  DataTable,
  FilterBar,
  FilterSelect,
  FormPageShell,
  InfoCallout,
  ListState,
  NotFound,
  PageHeader,
  Pagination,
  SearchBox,
  StaleBanner,
  StatusBadge,
  TagPill,
  norm,
  usePaged,
  useSim,
  type Column,
} from "../components/common";

export function GuruList() {
  const { guru, mapel } = useMaster();
  const [sim] = useSim();
  const [q, setQ] = useState("");
  const [mf, setMf] = useState("");

  const rows = guru.filter(
    (g) =>
      (!q || norm(g.nama).includes(norm(q)) || g.nip.includes(q)) &&
      (!mf || g.mapelIds.includes(mf)),
  );
  const pg = usePaged(rows, `${q}|${mf}`);

  const cols: Column<Guru>[] = [
    { header: "NO", render: () => null },
    { header: "Nama", primary: true, render: (g) => g.nama },
    { header: "NIP", align: "center", render: (g) => g.nip },
    {
      header: "Mata Pelajaran Diampu",
      align: "center",
      render: (g) => (
        <div className="md-tag-list">
          {g.mapelIds
            .map((m) => mapel.find((x) => x.id === m)?.nama)
            .filter(Boolean)
            .map((nama) => (
              <TagPill key={nama}>{nama}</TagPill>
            ))}
        </div>
      ),
    },
    { header: "Status", align: "center", badge: true, render: (g) => <StatusBadge aktif={g.aktif} /> },
    {
      header: "Aksi",
      render: (g) => (
        <Link to={`/data-master/guru/${g.id}/ubah`} className="md-btn md-btn--outline md-btn--sm">
          <Pencil size={13} /> Ubah
        </Link>
      ),
    },
  ];

  return (
    <div className="md-page">
      <PageHeader
        title="Daftar Guru"
        action={
          <ButtonLink to="/data-master/guru/tambah" plus>
            Tambah Data Guru
          </ButtonLink>
        }
      />
      <FilterBar>
        <SearchBox value={q} onChange={setQ} placeholder="Cari nama atau NIP..." />
        <FilterSelect
          label="Mata Pelajaran"
          value={mf}
          onChange={setMf}
          options={mapel.map((m) => ({ value: m.id, label: m.nama }))}
        />
      </FilterBar>
      <Card>
        <ListState sim={sim} entity="guru" emptyText="Data guru tidak ditemukan">
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Data guru tidak ditemukan" />
          <Pagination {...pg} total={rows.length} shown={pg.slice.length} unit="guru" onPage={pg.setPage} />
        </ListState>
      </Card>
    </div>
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

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: { akunId: "", nip: data?.nip ?? "", mapelIds: data?.mapelIds ?? [] },
  });

  const selected = watch("mapelIds");
  const akun = AKUN_GURU.filter((a) => !guru.some((g) => g.email === a.email));
  if (isEdit && !data) {
    return <NotFound text="Data guru tidak ditemukan" to="/data-master/guru" back="Daftar Guru" />;
  }
  const noAccount = !isEdit && (sim === "noaccount" || akun.length === 0);

  const onSubmit = (v: FormValues) => {
    if (sim === "stale") return;
    if (!isEdit && !v.akunId) return setError("akunId", { message: "Pilih akun guru terlebih dahulu" });
    if (guru.some((g) => g.id !== data?.id && g.nip === v.nip)) {
      return setError("nip", { message: "NIP sudah terdaftar" });
    }
    if (v.mapelIds.some((m) => !mapel.find((x) => x.id === m)?.aktif)) {
      return setError("mapelIds", { message: "Mata pelajaran tidak aktif, tidak dapat dipilih" });
    }
    const a = AKUN_GURU.find((x) => x.id === v.akunId);
    upsert(
      "guru",
      data
        ? { ...data, nip: v.nip, mapelIds: v.mapelIds }
        : {
            id: newId("g"),
            nama: a?.nama ?? "",
            email: a?.email ?? "",
            nip: v.nip,
            mapelIds: v.mapelIds,
            aktif: true,
          },
    );
    toast.show("Data guru berhasil disimpan");
    nav("/data-master/guru");
  };

  const add = (m: string) =>
    m && !selected.includes(m) && setValue("mapelIds", [...selected, m], { shouldValidate: true });

  return (
    <FormPageShell
      backTo="/data-master/guru"
      title={isEdit ? "Ubah Data Guru" : "Tambah Data Guru"}
    >
      {sim === "stale" && isEdit && (
        <div className="mb-3">
          <StaleBanner onReload={() => setSim("")} />
        </div>
      )}
      {noAccount && (
        <div className="mb-3">
          <InfoCallout>
            Belum ada akun Guru Mata Pelajaran yang tersedia. Minta Admin menambahkannya lewat Manajemen Akun.
          </InfoCallout>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {isEdit ? (
          <>
            <div className="md-field">
              <label className="md-field__label">Nama</label>
              <div className="md-field__locked-wrap">
                <div className="md-field__input md-field__input--locked md-field__input--static">
                  {data?.nama ?? ""}
                </div>
                <Lock size={14} className="md-field__lock-icon" />
              </div>
              <div className="md-field__hint">Diubah lewat Manajemen Akun</div>
            </div>
            <div className="md-field">
              <label className="md-field__label">Email</label>
              <div className="md-field__locked-wrap">
                <div className="md-field__input md-field__input--locked md-field__input--static">
                  {data?.email ?? ""}
                </div>
                <Lock size={14} className="md-field__lock-icon" />
              </div>
              <div className="md-field__hint">Diubah lewat Manajemen Akun</div>
            </div>
          </>
        ) : (
          <div className="md-field">
            <label className="md-field__label">
              Pilih Akun Guru <span className="md-field__req">*</span>
            </label>
            <select
              disabled={noAccount}
              className={`md-field__select${errors.akunId ? " md-field__select--error" : ""}`}
              {...register("akunId")}
            >
              <option value="">Pilih akun guru</option>
              {akun.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nama}
                </option>
              ))}
            </select>
            {errors.akunId && <div className="md-field__error">{errors.akunId.message}</div>}
          </div>
        )}

        <div className="md-field">
          <label className="md-field__label">
            NIP <span className="md-field__req">*</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="Masukkan NIP"
            className={`md-field__input${errors.nip ? " md-field__input--error" : ""}`}
            {...register("nip")}
          />
          {errors.nip && <div className="md-field__error">{errors.nip.message}</div>}
        </div>

        <div className="md-field">
          <label className="md-field__label">
            Mata Pelajaran <span className="md-field__req">*</span>
          </label>
          <div className="md-mapel-add">
            <Plus size={15} className="md-mapel-add__icon" aria-hidden="true" />
            <select
              value=""
              onChange={(e) => add(e.target.value)}
              aria-label="Tambah mata pelajaran"
              className={`md-field__select md-mapel-add__select${
                errors.mapelIds ? " md-field__select--error" : ""
              }`}
            >
              <option value="">Tambah mata pelajaran</option>
              {mapel
                .filter((m: Mapel) => !selected.includes(m.id))
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.aktif ? m.nama : `${m.nama} (tidak aktif)`}
                  </option>
                ))}
            </select>
          </div>
          {errors.mapelIds && <div className="md-field__error">{errors.mapelIds.message}</div>}

          {selected.length === 0 ? (
            <p className="md-mapel-chips__empty">
              Belum ada mata pelajaran dipilih. Pilih dari daftar di atas.
            </p>
          ) : (
            <div className="md-mapel-chips">
              {selected.map((m) => {
                const nama = mapel.find((x) => x.id === m)?.nama ?? m;
                return (
                  <span className="md-mapel-chip" key={m}>
                    <span className="md-mapel-chip__label">{nama}</span>
                    <button
                      type="button"
                      className="md-mapel-chip__remove"
                      aria-label={`Hapus ${nama}`}
                      title={`Hapus ${nama}`}
                      onClick={() =>
                        setValue(
                          "mapelIds",
                          selected.filter((x) => x !== m),
                          { shouldValidate: true },
                        )
                      }
                    >
                      <X size={13} />
                    </button>
                  </span>
                );
              })}
            </div>
          )}
          {selected.length > 0 && (
            <p className="md-mapel-chips__count">
              {selected.length} mata pelajaran dipilih
            </p>
          )}
        </div>

        <div className="md-form-actions">
          <button
            type="button"
            className="md-btn md-btn--outline"
            onClick={() => nav("/data-master/guru")}
          >
            Batal
          </button>
          <button type="submit" className="md-btn md-btn--primary" disabled={noAccount}>
            Simpan
          </button>
        </div>
      </form>
    </FormPageShell>
  );
}

export const GuruDetailRedirect = () => <Navigate to="ubah" replace />;
