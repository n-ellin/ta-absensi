import { EditButton } from "@/components/ui/ActionButtons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Trash2, TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { PRD_REVISI } from "@/core/prdRevisi";
import { useHasRole } from "@/core/session";
import { kembaliKeSemester1, tahunAjaranSchema, type TahunAjaranValues } from "../schemas/tahunAjaranSchema";
import { newId, useMaster, useStale, type TahunAjaran } from "../data/store";
import {
  ButtonLink,
  Card,
  ConfirmModal,
  DataTable,
  FormPageShell,
  ListState,
  NotFound,
  PageHeader,
  Pagination,
  SaveError,
  StaleBanner,
  StatusBadge,
  ToggleSwitch,
  norm,
  usePaged,
  useServerList,
  useSim,
  type Column,
} from "../components/common";

import { useAuthStore } from "@/core/store/authStore";
import { masterDataService } from "../services/masterDataService";

const fmtDate = (iso: string) => {
  if (!iso) return "Belum diatur";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "Belum diatur"
    : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};

export function TahunAjaranList() {
  const { tahun, remove } = useMaster();
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const isAdmin = useHasRole("admin");
  const [sim] = useSim();
  const toast = useToast();
  const [delTarget, setDelTarget] = useState<TahunAjaran | null>(null);
  const [delErr, setDelErr] = useState<string | null>(null);
  const demoPg = usePaged(tahun, "ta");
  const srvPg = useServerList(
    !demo,
    (page, limit) => masterDataService.listAcademicYearsPage({ page, limit }),
    `${token ?? ""}|${tahun.length}`,
  );
  const pg = demo ? demoPg : srvPg;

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
                <EditButton to={`/data-master/tahun-ajaran/${t.id}/ubah`} label="Ubah" size="sm" />
                {!t.terkait && (
                  <Button variant="custom"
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
                  </Button>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="md-page md-page--list">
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
        <Alert variant="info" icon={<Info size={16} />}>
          Pembuatan tahun ajaran baru dan kenaikan kelas dilakukan lewat tombol Next Semester / Naik
          Kelas di menu Migrasi Tahun Ajaran. Koreksi metadata manual Tahun Ajaran dilakukan oleh Admin.
        </Alert>
      )}

      {delErr && (
        <Alert variant="danger" icon={<TriangleAlert size={16} />} className="small">
          {delErr}
        </Alert>
      )}

      <Card>
        <ListState sim={srvPg.sim || sim} entity="tahun ajaran" onRetry={srvPg.retry} headers={cols}>
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Tahun ajaran tidak ditemukan" />
        </ListState>
      </Card>

      <Pagination
        {...pg}
        shown={pg.slice.length}
        unit="tahun ajaran"
        onPage={pg.setPage}
        separate
      />

      {delTarget && (
        <ConfirmModal
          name={`${delTarget.nama} · ${delTarget.semester}`}
          aktif={delTarget.aktif}
          confirmIcon={<Trash2 size={14} />}
          title="Hapus Tahun Ajaran?"
          description="Penghapusan ini permanen dan tidak bisa dibatalkan."
          descriptionTone="danger"
          confirmLabel="Hapus Permanen"
          onClose={() => setDelTarget(null)}
          onConfirm={async () => {
            if (!await remove("tahun", delTarget.id)) return;
            toast.show("Tahun ajaran berhasil dihapus");
            setDelTarget(null);
          }}
        />
      )}
    </div>
  );
}

export function TahunAjaranForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const [sim, setSim] = useSim();
  const { tahun, save } = useMaster();
  const isStale = useStale("tahun") || sim === "stale";
  const existing = id ? tahun.find((t) => t.id === id) : undefined;

  const {
    control,
    register,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TahunAjaranValues>({
    resolver: zodResolver(tahunAjaranSchema({ semesterLama: existing?.semester, wajibAlasan: PRD_REVISI })),
    values: existing
      ? {
          nama: existing.nama,
          semester: existing.semester,
          mulai: existing.mulai,
          mulaiSemester2: existing.mulaiSemester2 ?? "",
          selesai: existing.selesai,
          alasan: "",
          aktif: existing.aktif,
        }
      : { nama: "", semester: "", mulai: "", mulaiSemester2: "", selesai: "", alasan: "", aktif: true },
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
  const semesterLocked = existing?.semester === "Semester 1";

  const kembali = PRD_REVISI && kembaliKeSemester1(existing?.semester, watch("semester"));

  const onSubmit = async (v: TahunAjaranValues) => {
    if (isStale) return;
    if (tahun.some((t) => t.id !== id && norm(t.nama) === norm(v.nama))) {
      setError("nama", { message: "Nama tahun ajaran sudah terdaftar" });
      return;
    }
    if (!await save("tahun", {
      id: existing?.id ?? newId("t"),
      nama: v.nama,
      semester: v.semester,
      mulai: v.mulai,
      mulaiSemester2: v.mulaiSemester2 || "",
      selesai: v.selesai || "",
      alasan: kembali ? v.alasan : undefined,
      aktif: v.aktif,
      terkait: existing?.terkait ?? false,
    }, (message) => setError("root.server", { message }))) return;
    toast.show("Tahun ajaran berhasil disimpan");
    nav("/data-master/tahun-ajaran");
  };

  return (
    <FormPageShell
      backTo="/data-master/tahun-ajaran"
      title={existing ? "Ubah Tahun Ajaran" : "Tambah Tahun Ajaran"}
    >
      {isStale && (
        <div className="mb-3">
          <StaleBanner onReload={() => setSim("")} />
        </div>
      )}

      <SaveError message={errors.root?.server?.message} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="md-field">
          <label className="md-field__label">
            Tahun Ajaran <span className="md-field__req">*</span>
          </label>
          <Input
            containerClassName="mb-0"
            type="text"
            placeholder="Contoh: 2026/2027"
            error={errors.nama?.message}
            {...register("nama")}
          />
          {!errors.nama && (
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
                options={(semesterLocked ? ["Semester 1"] : ["Semester 1", "Semester 2"]).map((value) => ({ value, label: value }))}
              />
            )}
          />
          {semesterLocked && (
            <div className="md-field__hint">Pindah ke Semester 2 hanya lewat Migrasi Tahun Ajaran oleh Waka Kurikulum</div>
          )}
        </div>

        {kembali && (
          <div className="md-field">
            <label className="md-field__label" htmlFor="tahun-alasan">
              Alasan <span className="md-field__req">*</span>
            </label>
            <Input
              id="tahun-alasan"
              containerClassName="mb-0"
              type="text"
              placeholder="Contoh: Salah memilih semester saat pengisian awal"
              error={errors.alasan?.message}
              {...register("alasan")}
            />
            {!errors.alasan && <div className="md-field__hint">Wajib diisi dan tercatat di Log Aktivitas</div>}
          </div>
        )}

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
          {PRD_REVISI && (
            <div className="col-sm-6">
              <div className="md-field">
                <label className="md-field__label" htmlFor="tahun-semester-2">Awal Semester 2 (opsional)</label>
                <Controller
                  control={control}
                  name="mulaiSemester2"
                  render={({ field, fieldState }) => (
                    <DatePicker
                      id="tahun-semester-2"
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
                <div className="md-field__hint">Wajib diisi sebelum import jadwal</div>
              </div>
            </div>
          )}
        </div>

        <ToggleSwitch
          label="Status Aktif"
          checked={aktifVal}
          onChange={(next) => setValue("aktif", next)}
        />

        {aktifVal && (
          <div className="mb-3">
            <Alert variant="warning" icon={<TriangleAlert size={16} />}>
              Mengaktifkan tahun ajaran ini akan otomatis menonaktifkan tahun ajaran yang sedang
              aktif.
            </Alert>
          </div>
        )}

        <div className="md-form-actions">
          <Button variant="custom"
            type="button"
            className="md-btn md-btn--outline"
            onClick={() => nav("/data-master/tahun-ajaran")}
          >
            Batal
          </Button>
          <Button variant="custom" type="submit" className="md-btn md-btn--primary" disabled={isStale || isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </form>
    </FormPageShell>
  );
}
