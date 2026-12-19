import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Trash2, TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { useHasRole } from "@/core/dummy/session";
import { newId, useMaster, type TahunAjaran } from "../data/store";
import {
  ButtonLink,
  Card,
  ConfirmModal,
  DataTable,
  FormPageShell,
  InfoCallout,
  ListState,
  NotFound,
  PageHeader,
  Pagination,
  StaleBanner,
  StatusBadge,
  ToggleSwitch,
  WarnCallout,
  norm,
  usePaged,
  useSim,
  type Column,
} from "../components/common";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export function TahunAjaranList() {
  const { tahun, remove } = useMaster();
  const isAdmin = useHasRole("admin");
  const [sim] = useSim();
  const toast = useToast();
  const [delTarget, setDelTarget] = useState<TahunAjaran | null>(null);
  const [delErr, setDelErr] = useState<string | null>(null);
  const pg = usePaged(tahun, "ta");

  const cols: Column<TahunAjaran>[] = [
    { header: "Tahun Ajaran", primary: true, render: (t) => t.nama },
    { header: "Semester", align: "center", primary: true, render: (t) => t.semester },
    {
      header: "Tanggal Mulai - Selesai",
      align: "center",
      primary: true,
      render: (t) => `${fmtDate(t.mulai)} - ${fmtDate(t.selesai)}`,
    },
    { header: "Status", align: "center", badge: true, render: (t) => <StatusBadge aktif={t.aktif} /> },
    ...(isAdmin
      ? [
          {
            header: "Aksi",
            render: (t: TahunAjaran) => (
              <div className="md-aksi-group">
                <Link
                  to={`/data-master/tahun-ajaran/${t.id}/ubah`}
                  className="md-btn md-btn--outline md-btn--sm"
                >
                  <Pencil size={13} /> Ubah
                </Link>
                {!t.terkait && (
                  <button
                    type="button"
                    className="md-btn md-btn--icon-danger"
                    aria-label={`Hapus ${t.nama}`}
                    onClick={() => {
                      if (t.terkait) {
                        setDelErr("Tahun ajaran memiliki data terkait dan tidak dapat dihapus");
                      } else {
                        setDelErr(null);
                        setDelTarget(t);
                      }
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="md-page">
      <PageHeader
        title="Daftar Tahun Ajaran"
        action={
          isAdmin ? (
            <ButtonLink to="/data-master/tahun-ajaran/tambah" plus>
              Tambah Tahun Ajaran
            </ButtonLink>
          ) : undefined
        }
        actionHint={
          isAdmin
            ? "Gunakan hanya untuk setup awal sistem atau pemulihan data"
            : undefined
        }
      />

      {!isAdmin && (
        <InfoCallout>
          Pembuatan tahun ajaran baru dan kenaikan kelas dilakukan lewat tombol Next Semester / Naik
          Kelas (Epic 10). Koreksi metadata manual Tahun Ajaran dilakukan oleh Admin.
        </InfoCallout>
      )}

      {delErr && (
        <Alert variant="danger" icon={<TriangleAlert size={16} />} className="small">
          {delErr}
        </Alert>
      )}

      <Card>
        <ListState sim={sim} entity="tahun ajaran">
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Tahun ajaran tidak ditemukan" />
        </ListState>
      </Card>

      <Pagination
        {...pg}
        total={tahun.length}
        shown={pg.slice.length}
        unit="tahun ajaran"
        onPage={pg.setPage}
        separate
      />

      {delTarget && (
        <ConfirmModal
          open
          name={delTarget.nama}
          aktif={delTarget.aktif}
          confirmIcon={<Trash2 size={14} />}
          title="Hapus Tahun Ajaran?"
          description="Tahun ajaran yang belum memiliki data terkait akan dihapus permanen."
          confirmLabel="Hapus"
          onClose={() => setDelTarget(null)}
          onConfirm={() => {
            remove("tahun", delTarget.id);
            toast.show("Tahun ajaran berhasil dihapus");
            setDelTarget(null);
          }}
        />
      )}
    </div>
  );
}

const schema = z
  .object({
    nama: z.string().trim().min(1, "Nama tahun ajaran wajib diisi"),
    semester: z.string().min(1, "Semester wajib dipilih"),
    mulai: z.string().min(1, "Tanggal mulai wajib diisi"),
    selesai: z.string().optional(),
    aktif: z.boolean(),
  })
  .refine((v) => !v.mulai || !v.selesai || v.selesai >= v.mulai, {
    path: ["selesai"],
    message: "Tanggal selesai tidak boleh lebih awal dari tanggal mulai",
  });
type FormVal = z.infer<typeof schema>;

export function TahunAjaranForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const [sim, setSim] = useSim();
  const { tahun, upsert } = useMaster();
  const existing = id ? tahun.find((t) => t.id === id) : undefined;

  const {
    control,
    register,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormVal>({
    resolver: zodResolver(schema),
    defaultValues: existing
      ? {
          nama: existing.nama,
          semester: existing.semester,
          mulai: existing.mulai,
          selesai: existing.selesai,
          aktif: existing.aktif,
        }
      : { nama: "", semester: "", mulai: "", selesai: "", aktif: true },
  });

  if (id && !existing) {
    return (
      <NotFound
        text="Tahun ajaran tidak ditemukan"
        to="/data-master/tahun-ajaran"
        back="Daftar Tahun Ajaran"
      />
    );
  }

  const aktifVal = watch("aktif");

  const onSubmit = (v: FormVal) => {
    if (sim === "stale") return;
    if (tahun.some((t) => t.id !== id && norm(t.nama) === norm(v.nama))) {
      setError("nama", { message: "Nama tahun ajaran sudah terdaftar" });
      return;
    }
    upsert("tahun", {
      id: existing?.id ?? newId("t"),
      nama: v.nama,
      semester: v.semester,
      mulai: v.mulai,
      selesai: v.selesai || v.mulai,
      aktif: v.aktif,
      terkait: existing?.terkait ?? false,
    });
    toast.show("Tahun ajaran berhasil disimpan");
    nav("/data-master/tahun-ajaran");
  };

  return (
    <FormPageShell
      backTo="/data-master/tahun-ajaran"
      title={existing ? "Ubah Tahun Ajaran" : "Tambah Tahun Ajaran"}
    >
      {sim === "stale" && (
        <div className="mb-3">
          <StaleBanner onReload={() => setSim("")} />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="md-field">
          <label className="md-field__label">
            Tahun Ajaran <span className="md-field__req">*</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: 2026/2027"
            className={`md-field__input${errors.nama ? " md-field__input--error" : ""}`}
            {...register("nama")}
          />
          {errors.nama ? (
            <div className="md-field__error">{errors.nama.message}</div>
          ) : (
            <div className="md-field__hint">Format standar: 4 digit awal / 4 digit akhir</div>
          )}
        </div>

        <div className="md-field">
          <label className="md-field__label">
            Semester <span className="md-field__req">*</span>
          </label>
          <Controller
            name="semester"
            control={control}
            render={({ field, fieldState }) => (
              <Dropdown
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                triggerRef={field.ref}
                placeholder="Pilih semester"
                error={fieldState.error?.message}
                options={["Semester 1", "Semester 2"].map((value) => ({ value, label: value }))}
              />
            )}
          />
        </div>

        <div className="row g-3">
          <div className="col-sm-6">
            <div className="md-field">
              <label className="md-field__label" htmlFor="tahun-mulai">
                Tanggal Mulai <span className="md-field__req">*</span>
              </label>
              <Controller
                control={control}
                name="mulai"
                render={({ field, fieldState }) => (
                  <DatePicker
                    id="tahun-mulai"
                    mode="single"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    triggerRef={field.ref}
                    error={fieldState.error?.message}
                  />
                )}
              />
            </div>
          </div>
          <div className="col-sm-6">
            <div className="md-field">
              <label className="md-field__label" htmlFor="tahun-selesai">Tanggal Selesai (opsional)</label>
              <Controller
                control={control}
                name="selesai"
                render={({ field, fieldState }) => (
                  <DatePicker
                    id="tahun-selesai"
                    mode="single"
                    clearable
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    triggerRef={field.ref}
                    error={fieldState.error?.message}
                  />
                )}
              />
            </div>
          </div>
        </div>

        <ToggleSwitch
          label="Status Aktif"
          checked={aktifVal}
          onChange={(next) => setValue("aktif", next)}
        />

        {aktifVal && (
          <div className="mb-3">
            <WarnCallout>
              Mengaktifkan tahun ajaran ini akan otomatis menonaktifkan tahun ajaran yang sedang
              aktif.
            </WarnCallout>
          </div>
        )}

        <div className="md-form-actions">
          <button
            type="button"
            className="md-btn md-btn--outline"
            onClick={() => nav("/data-master/tahun-ajaran")}
          >
            Batal
          </button>
          <button type="submit" className="md-btn md-btn--primary" disabled={sim === "stale"}>
            Simpan
          </button>
        </div>
      </form>
    </FormPageShell>
  );
}
