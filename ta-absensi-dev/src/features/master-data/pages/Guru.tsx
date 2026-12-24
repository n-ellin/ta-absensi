import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Info, Lock, Pencil } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { newId, useMaster, useStale, type Guru } from "../data/store";
import {
  ButtonLink,
  Card,
  DataTable,
  FilterBar,
  FilterSelect,
  FormPageShell,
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

import { useHasRole } from "@/core/dummy/session";
import { useAuthStore } from "@/core/store/authStore";
import { masterDataService } from "../services/masterDataService";

export function GuruList() {
  const { guru, mapel } = useMaster();
  const canWrite = useHasRole("admin", "waka_kurikulum");
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [sim] = useSim("mapel");
  const [q, setQ] = useState("");
  const dq = useDebouncedValue(q.trim(), 300);
  const [mf, setMf] = useState("");

  const rows = demo
    ? guru.filter(
        (g) =>
          (!q || norm(g.nama).includes(norm(q)) || g.nip.includes(q)) &&
          (!mf || g.mapelIds.includes(mf)),
      )
    : [];
  const demoPg = usePaged(rows, `${q}|${mf}`);
  const srvPg = useServerList(
    !demo,
    (page, limit) =>
      masterDataService.listTeachersPage({
        page,
        limit,
        q: dq || undefined,
        subject_id: mf ? Number(mf) : undefined,
      }),
    `${token ?? ""}|${dq}|${mf}|${guru.length}`,
  );
  const pg = demo ? demoPg : srvPg;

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
    ...(canWrite ? [{
      header: "Aksi",
      render: (g) => (
        <Link to={`/data-master/guru/${g.id}/ubah`} className="md-btn md-btn--outline md-btn--sm">
          <Pencil size={13} /> Ubah
        </Link>
      ),
    }] : []),
  ];

  return (
    <div className="md-page md-page--list">
      <PageHeader
        title="Daftar Guru"
        action={
          canWrite ? (
            <ButtonLink to="/data-master/guru/tambah" plus>
              Tambah Data Guru
            </ButtonLink>
          ) : undefined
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
        <ListState sim={srvPg.sim || sim} onRetry={srvPg.retry} entity="guru" emptyText="Data guru tidak ditemukan" headers={cols}>
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Data guru tidak ditemukan" />
          <Pagination {...pg} shown={pg.slice.length} unit="guru" onPage={pg.setPage} />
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
  const { guru, mapel, save, candidates } = useMaster();
  const [sim, setSim] = useSim("mapel", ...(isEdit ? [] : ["candidates" as const]));
  const isStale = useStale("guru") || sim === "stale";
  const toast = useToast();
  const nav = useNavigate();
  const data = guru.find((g) => g.id === id);

  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: { akunId: "", nip: data?.nip ?? "", mapelIds: data?.mapelIds ?? [] },
  });

  const selected = watch("mapelIds");
  const akun = candidates.filter((a) => !guru.some((g) => g.email === a.email));
  if (isEdit && !data) {
    return <NotFound text="Data guru tidak ditemukan" to="/data-master/guru" back="Daftar Guru" />;
  }
  if (sim === "error") {
    return <Card><ListState sim={sim} entity="guru">{null}</ListState></Card>;
  }
  const noAccount = !isEdit && (sim === "noaccount" || akun.length === 0);

  const onSubmit = async (v: FormValues) => {
    if (isStale) return;
    if (!isEdit && !v.akunId) return setError("akunId", { message: "Pilih akun guru terlebih dahulu" });
    if (guru.some((g) => g.id !== data?.id && g.nip === v.nip)) {
      return setError("nip", { message: "NIP sudah terdaftar" });
    }
    if (v.mapelIds.some((m) => !mapel.find((x) => x.id === m)?.aktif)) {
      return setError("mapelIds", { message: "Mata pelajaran tidak aktif, tidak dapat dipilih" });
    }
    const a = candidates.find((x) => x.id === v.akunId);
    if (!await save(
      "guru",
      data
        ? { ...data, nip: v.nip, mapelIds: v.mapelIds }
        : {
            id: newId("g"), userId: a?.id,
            nama: a?.nama ?? "",
            email: a?.email ?? "",
            nip: v.nip,
            mapelIds: v.mapelIds,
            aktif: true,
          },
      (message) => setError("root.server", { message }),
    )) return;
    toast.show("Data guru berhasil disimpan");
    nav("/data-master/guru");
  };

  return (
    <FormPageShell
      backTo="/data-master/guru"
      title={data ? `Ubah Data Guru — ${data.nama}` : "Tambah Data Guru"}
    >
      {isStale && isEdit && (
        <div className="mb-3">
          <StaleBanner onReload={() => setSim("")} />
        </div>
      )}
      {noAccount && (
        <div className="mb-3">
          <Alert variant="info" icon={<Info size={16} />}>
            Belum ada akun Guru Mata Pelajaran yang tersedia. Minta Admin menambahkannya lewat Manajemen Akun.
          </Alert>
        </div>
      )}

      <SaveError message={errors.root?.server?.message} />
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
        ) : !noAccount && (
          <div className="md-field">
            <label className="md-field__label">
              Pilih Akun Guru <span className="md-field__req">*</span>
            </label>
            <Controller
              name="akunId"
              control={control}
              render={({ field, fieldState }) => (
                <Dropdown
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  triggerRef={field.ref}
                  placeholder="Pilih akun guru"
                  error={fieldState.error?.message}
                  options={akun.map((a) => ({ value: a.id, label: a.nama, description: a.email }))}
                />
              )}
            />
          </div>
        )}

        {!noAccount && (
          <>
            <div className="md-field">
              <label className="md-field__label">
                NIP <span className="md-field__req">*</span>
              </label>
              <Input
                type="text"
                inputMode="numeric"
                placeholder="Masukkan NIP"
                containerClassName="mb-0"
                error={errors.nip?.message}
                {...register("nip")}
              />
            </div>

            <div className="md-field">
              <label className="md-field__label">
                Mata Pelajaran <span className="md-field__req">*</span>
              </label>
              <Dropdown
                multiple
                value={selected}
                onChange={(next) => setValue("mapelIds", next, { shouldValidate: true })}
                placeholder="Pilih mata pelajaran"
                error={errors.mapelIds?.message}
                options={mapel.map((m) => ({
                  value: m.id,
                  label: m.aktif ? m.nama : m.nama + " (tidak aktif)",
                }))}
              />
            </div>
          </>
        )}

        <div className="md-form-actions">
          <Button variant="custom"
            type="button"
            className="md-btn md-btn--outline"
            onClick={() => nav("/data-master/guru")}
          >
            Batal
          </Button>
          <Button variant="custom" type="submit" className="md-btn md-btn--primary" disabled={noAccount || isStale || isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </form>
    </FormPageShell>
  );
}

export const GuruDetailRedirect = () => <Navigate to="ubah" replace />;
