import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ChevronRight, Info, Lock, Pencil, User } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useHasRole } from "@/core/dummy/session";
import { kelasNama, useMaster, useStale } from "../data/store";
import {
  BackLink,
  Card,
  DataTable,
  FilterBar,
  FilterSelect,
  ListState,
  NotFound,
  PageHeader,
  Pagination,
  SearchBox,
  SaveError,
  StaleBanner,
  StatusBadge,
  TagPill,
  norm,
  useDebouncedValue,
  usePaged,
  useServerList,
  useSim,
  type Column,
} from "../components/common";
import { useAuthStore } from "@/core/store/authStore";
import { masterDataService } from "../services/masterDataService";
import type { Siswa } from "../data/store";

export function SiswaList() {
  const { siswa, kelas } = useMaster();
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [sim] = useSim("kelas");
  const [q, setQ] = useState("");
  const dq = useDebouncedValue(q.trim(), 300);
  const [kf, setKf] = useState("");
  const [sf, setSf] = useState("");

  const rows = demo
    ? siswa.filter(
        (s) =>
          (!q || norm(s.nama).includes(norm(q)) || s.nisn.includes(q)) &&
          (!kf || (kf === "none" ? s.kelasId === null : s.kelasId === kf)) &&
          (!sf || String(s.aktif) === sf),
      )
    : [];
  const demoPg = usePaged(rows, `${q}|${kf}|${sf}`);
  const srvPg = useServerList(
    !demo,
    (page, limit) =>
      masterDataService.listStudentsPage({
        page,
        limit,
        q: dq || undefined,
        class_id: kf && kf !== "none" ? Number(kf) : undefined,
        unassigned: kf === "none" ? true : undefined,
        status: sf === "true" ? "active" : sf === "false" ? "inactive" : undefined,
      }),
    `${token ?? ""}|${dq}|${kf}|${sf}|${siswa.length}`,
  );
  const pg = demo ? demoPg : srvPg;

  const cols: Column<Siswa>[] = [
    { header: "NO", render: () => null },
    { header: "Nama", primary: true, render: (s) => s.nama },
    { header: "NISN", align: "center", render: (s) => s.nisn },
    {
      header: "Kelas",
      align: "center",
      render: (s) => <TagPill warn={s.kelasId === null}>{kelasNama(kelas, s.kelasId)}</TagPill>,
    },
    { header: "Status", align: "center", badge: true, render: (s) => <StatusBadge aktif={s.aktif} /> },
    {
      header: "Aksi",
      render: (s) => (
        <Link to={`/data-master/siswa/${s.id}`} className="md-btn md-btn--outline md-btn--sm">
          Detail <ChevronRight size={14} />
        </Link>
      ),
    },
  ];

  return (
    <div className="md-page md-page--list">
      <PageHeader
        title="Daftar Siswa"
        subtitle="Data siswa baru muncul otomatis saat siswa mendaftar"
      />
      <FilterBar>
        <SearchBox value={q} onChange={setQ} placeholder="Cari nama atau NISN..." />
        <FilterSelect
          label="Kelas"
          value={kf}
          onChange={setKf}
          options={[
            { value: "none", label: "Tanpa Kelas" },
            ...kelas.map((k) => ({ value: k.id, label: k.nama })),
          ]}
        />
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
        <ListState sim={srvPg.sim || sim} entity="siswa" onRetry={srvPg.retry} headers={cols}>
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Siswa tidak ditemukan" />
          <Pagination {...pg} shown={pg.slice.length} unit="siswa" onPage={pg.setPage} />
        </ListState>
      </Card>
    </div>
  );
}

const schema = z.object({
  nama: z.string().trim().min(1, "Nama lengkap wajib diisi"),
  nisn: z
    .string()
    .trim()
    .min(1, "NISN wajib diisi")
    .regex(/^\d{10}$/, "NISN harus 10 digit angka"),
  kelasId: z.string(),
});
type FormValues = z.infer<typeof schema>;

export function SiswaDetail({ edit }: { edit: boolean }) {
  const { id } = useParams();
  const { siswa, kelas, save } = useMaster();
  const canWrite = useHasRole("admin", "waka_kurikulum");
  const [sim, setSim] = useSim("kelas");
  const isStale = useStale("siswa") || sim === "stale";
  const toast = useToast();
  const nav = useNavigate();
  const data = siswa.find((s) => s.id === id);
  const editing = edit && canWrite;

  const {
    control,
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: data && { nama: data.nama, nisn: data.nisn, kelasId: data.kelasId ?? "" },
  });

  if (sim === "loading" || sim === "error") {
    return (
      <Card>
        <ListState sim={sim} entity="siswa">
          <></>
        </ListState>
      </Card>
    );
  }
  if (!data || sim === "empty") {
    return <NotFound text="Data siswa tidak ditemukan" to="/data-master/siswa" back="Daftar Siswa" />;
  }

  const kelasId = watch("kelasId");
  const kelasChanged = (kelasId || null) !== data.kelasId;
  const options = [
    { value: "", label: "Tanpa Kelas" },
    ...kelas
      .filter((k) => k.aktif || k.id === data.kelasId)
      .map((k) => ({ value: k.id, label: k.nama })),
  ];

  const onSubmit = async (v: FormValues) => {
    if (isStale) return;
    if (siswa.some((s) => s.id !== data.id && s.nisn === v.nisn)) {
      return setError("nisn", { message: "NISN sudah terdaftar" });
    }
    if (!await save("siswa", {
      ...data,
      nama: v.nama.trim(),
      nisn: v.nisn,
      kelasId: v.kelasId || null,
      siswaInti: kelasChanged ? false : data.siswaInti,
    }, (message) => setError("root.server", { message }))) return;
    toast.show("Data siswa berhasil diperbarui");
    nav("/data-master/siswa");
  };

  return (
    <div className="md-detail-shell">
      <BackLink to="/data-master/siswa" current={data.nama}>
        Daftar Siswa
      </BackLink>

      <div className="md-detail-head">
        <div className="md-detail-head__left">
          <h1 className="page-header__title">{data.nama}</h1>
          <StatusBadge aktif={data.aktif} />
          <span className="small text-secondary d-inline-flex align-items-center gap-1">
            <Lock size={13} /> (Diatur di Manajemen akun)
          </span>
        </div>
        {canWrite && !editing && (
          <Link to={`/data-master/siswa/${data.id}/ubah`} className="md-btn md-btn--primary">
            <Pencil size={14} /> Edit Data Siswa
          </Link>
        )}
      </div>

      <div className="md-form-card">
        {isStale && editing && (
          <div className="mb-3">
            <StaleBanner onReload={() => setSim("")} />
          </div>
        )}
        <div className="md-card-section-head">
          <div className="md-card-section-head__left">
            <span className="md-icon-box">
              <User size={18} />
            </span>
            <div>
              <div className="fw-bold" style={{ fontSize: "0.9375rem", color: "#282333" }}>
                Data Siswa
              </div>
              <div className="text-secondary" style={{ fontSize: "0.78125rem" }}>
                Informasi identitas dan penempatan rombel kelas vokasi
              </div>
            </div>
          </div>
        </div>

        <SaveError message={errors.root?.server?.message} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="md-field">
            <label className="md-field__label">
              Nama Lengkap {editing && <span className="md-field__req">*</span>}
            </label>
            {editing ? (
              <Input
                containerClassName="mb-0"
                type="text"
                error={errors.nama?.message}
                {...register("nama")}
              />
            ) : (
              <div className="md-field__input md-field__input--static">{data.nama}</div>
            )}
            {editing && !errors.nama && (
                <div className="md-field__hint">
                  <Info size={13} /> Perubahan nama akan tersinkron ke akun dan tampil di seluruh sistem
                </div>
              )}
          </div>

          <div className="md-field">
            <label className="md-field__label">
              NISN {editing && <span className="md-field__req">*</span>}
            </label>
            {editing ? (
              <Input
                containerClassName="mb-0"
                type="text"
                inputMode="numeric"
                error={errors.nisn?.message}
                {...register("nisn")}
              />
            ) : (
              <div className="md-field__input md-field__input--static">{data.nisn}</div>
            )}
          </div>

          <div className="md-field">
            <label className="md-field__label">
              Kelas / Rombongan Belajar {editing && <span className="md-field__req">*</span>}
            </label>
            {editing ? (
              <Controller
                name="kelasId"
                control={control}
                render={({ field, fieldState }) => (
                  <Dropdown
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    triggerRef={field.ref}
                    placeholder="Pilih kelas"
                    error={fieldState.error?.message}
                    options={options}
                  />
                )}
              />
            ) : (
              <div className="md-field__input md-field__input--static">
                {kelasNama(kelas, data.kelasId)}
              </div>
            )}
          </div>

          <div className="md-field">
            <label className="md-field__label">
              Surel Akun Institusi <Lock size={13} className="text-secondary" />
            </label>
            <div className="md-field__input md-field__input--locked md-field__input--static">
              {data.email}
            </div>
            <div className="md-field__hint">Tidak dapat diubah di sini</div>
          </div>

          {data.kelasId === null && !kelasId && (
            <div className="mb-3">
              <Alert variant="info" icon={<Info size={16} />}>
                Siswa tanpa kelas akan dinonaktifkan otomatis oleh sistem jika tetap tanpa kelas selama 1 bulan.
              </Alert>
            </div>
          )}

          {editing && data.siswaInti && kelasChanged && (
            <div className="mb-3">
              <Alert variant="info" icon={<Info size={16} />}>
                Mengubah atau mengosongkan kelas siswa ini akan otomatis mencabut posisi &amp; peran Siswa Inti
                (Pengurus Kelas) yang sedang dipegang.
              </Alert>
            </div>
          )}

          {editing && (
            <div className="md-form-actions">
              <Button variant="custom"
                type="button"
                className="md-btn md-btn--outline"
                onClick={() => nav(`/data-master/siswa/${data.id}`)}
              >
                Batal
              </Button>
              <Button variant="custom" type="submit" className="md-btn md-btn--primary" disabled={isStale || isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
