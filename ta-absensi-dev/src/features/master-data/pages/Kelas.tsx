import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
import { useAuthStore } from "@/core/store/authStore";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Ban,
  CheckCircle2,
  ChevronRight,
  Info,
  Lock,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { KELAS_DIAJAR_SAYA } from "@/core/dummyData";
import { useHasRole } from "@/core/session";
import {
  currentClassId,

  YEAR_ROLES,
  newId,
  useMaster,
  useStale,
  type Kelas,
  type Siswa,
} from "../data/store";
import {
  BackLink,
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
  SaveError,
  StaleBanner,
  StatusBadge,
  ToggleSwitch,
  norm,
  useDebouncedValue,
  usePaged,
  useServerList,
  useSim,
  type Column,
} from "../components/common";

import { ClassInfoCards, RosterHead } from "../components/ClassInfo";
import { masterDataService } from "../services/masterDataService";

export function KelasList() {
  const { kelas, siswa, tahun } = useMaster();
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const canEdit = useHasRole("admin", "waka_kurikulum");
  const canFilterYear = useHasRole(...YEAR_ROLES);
  const [sim] = useSim("siswa");
  const [q, setQ] = useState("");
  const dq = useDebouncedValue(q.trim(), 300);
  const [tf, setTf] = useState("");
  const [yf, setYf] = useState("");
  const [sf, setSf] = useState("");

  const rows = demo
    ? kelas.filter(
        (k) =>
          (!q || norm(k.nama).includes(norm(q))) &&
          (!tf || String(k.tingkat) === tf) &&
          (!yf || k.tahun === yf) &&
          (!sf || String(k.aktif) === sf),
      )
    : [];
  const demoPg = usePaged(rows, `${q}|${tf}|${yf}|${sf}`);
  const selectedYear = tahun.find((t) => t.nama === yf);
  const srvPg = useServerList(
    !demo,
    (page, limit) =>
      masterDataService.listClassesPage({
        page,
        limit,
        q: dq || undefined,
        grade_level: tf ? Number(tf) : undefined,
        academic_year_id: selectedYear ? Number(selectedYear.id) : undefined,
        status: sf === "true" ? "active" : sf === "false" ? "inactive" : undefined,
      }),
    `${token ?? ""}|${dq}|${tf}|${yf}|${sf}|${kelas.length}`,
  );
  const pg = demo ? demoPg : srvPg;
  const count = (id: string) => siswa.filter((s) => s.kelasId === id).length;

  const cols: Column<Kelas>[] = [
    { header: "Nama Kelas", primary: true, render: (k) => k.nama },
    { header: "Tingkat", align: "center", render: (k) => k.tingkat },
    { header: "Tahun Ajaran", align: "center", render: (k) => k.tahun },
    {
      header: "Wali Kelas",
      align: "center",
      render: (k) =>
        k.waliKelas ?? <span className="text-secondary">Belum Ditentukan</span>,
    },
    {
      header: "Jumlah Siswa",
      align: "center",
      render: (k) => (
        <span className="d-inline-flex align-items-center gap-1">
          <Users size={14} className="text-secondary" />
          {count(k.id)} Siswa
        </span>
      ),
    },
    { header: "Status", align: "center", badge: true, render: (k) => <StatusBadge aktif={k.aktif} /> },
    {
      header: "Aksi",
      render: (k) => (
        <Link to={`/data-master/kelas/${k.id}`} className="md-btn md-btn--outline md-btn--sm">
          Detail <ChevronRight size={14} />
        </Link>
      ),
    },
  ];

  return (
    <div className="md-page md-page--list">
      <div className="md-tabs">
        <span className="md-tab is-active">Data Kelas</span>
        <Link to="/manajemen-wali-kelas" className="md-tab">
          Wali Kelas
        </Link>
      </div>

      <PageHeader
        title="Daftar Kelas"
        action={
          canEdit ? (
            <ButtonLink to="/data-master/kelas/tambah" plus>
              Tambah Kelas
            </ButtonLink>
          ) : undefined
        }
      />

      <FilterBar>
        <SearchBox value={q} onChange={setQ} placeholder="Cari nama kelas..." />
        <FilterSelect
          label="Tingkat"
          value={tf}
          onChange={setTf}
          options={["10", "11", "12"].map((v) => ({ value: v, label: `Tingkat ${v}` }))}
        />
        {canFilterYear && (
          <FilterSelect
            label="Tahun ajaran"
            value={yf}
            onChange={setYf}
            options={tahun.map((t) => ({ value: t.nama, label: t.nama }))}
          />
        )}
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
        <ListState sim={srvPg.sim || sim} entity="kelas" onRetry={srvPg.retry} headers={cols}>
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Kelas tidak ditemukan" />
          <Pagination {...pg} shown={pg.slice.length} unit="kelas" onPage={pg.setPage} />
        </ListState>
      </Card>
    </div>
  );
}

export function KelasDetail({
  hideStudents = false,
  backTo = "/data-master/kelas",
}: {
  hideStudents?: boolean;
  backTo?: string;
}) {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const [sim] = useSim(hideStudents ? "taughtIds" : "siswa");
  const { kelas, siswa, save, remove, loadedForToken, loading } = useMaster();
  const canEdit = useHasRole("admin", "waka_kurikulum") && !hideStudents;
  const [modal, setModal] = useState<"off" | "on" | "del" | null>(null);

  const token = useAuthStore(s => s.token);
  const taughtIds = useMaster(s => s.taughtIds);
  const allowedIds = token && !token.startsWith("dummy-token-") ? taughtIds : KELAS_DIAJAR_SAYA;
  const k = kelas.find(x => x.id === id && (!hideStudents || allowedIds.includes(x.id)));
  const anggota = k ? siswa.filter((s) => s.kelasId === k.id) : [];
  const pg = usePaged(anggota, k?.id ?? "");
  if (token && !token.startsWith("dummy-token-") && (loading || loadedForToken !== token)) return <p role="status">Memuat kelas…</p>;
  if (sim === "error") return <Card><ListState sim={sim} entity="kelas">{null}</ListState></Card>;
  if (!k) return <NotFound text="Kelas tidak ditemukan" to={backTo} back="Daftar Kelas" />;

  const cols: Column<Siswa>[] = [
    { header: "No", render: () => null },
    { header: "Nama", primary: true, render: (s) => s.nama },
    { header: "NISN", align: "center", render: (s) => s.nisn },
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
    <div className="md-page md-page--detail">
      <div>
        {!hideStudents && (
          <BackLink to={backTo} current={k.nama}>
            Daftar Kelas
          </BackLink>
        )}
        <div className="md-detail-head mb-0">
          <div className="md-detail-head__left">
            <h1 className="page-header__title">{k.nama}</h1>
            {hideStudents ? <BackLink to={backTo} /> : <StatusBadge aktif={k.aktif} />}
          </div>
          {canEdit && (
            <div className="page-header__action-row">
              {k.aktif ? (
                <Link to={`/data-master/kelas/${k.id}/ubah`} className="md-btn md-btn--outline">
                  <Pencil size={14} /> Ubah
                </Link>
              ) : (
                <Tooltip text="Aktifkan kelas ini dulu untuk mengubahnya">
                  <Button variant="custom" type="button" className="md-btn md-btn--outline" disabled>
                    <Pencil size={14} /> Ubah
                  </Button>
                </Tooltip>
              )}
              <Button variant="custom"
                type="button"
                className={`md-btn ${k.aktif ? "md-btn--soft-danger" : "md-btn--soft-success"}`}
                onClick={() => setModal(k.aktif ? "off" : "on")}
              >
                {k.aktif ? <Ban size={14} /> : <CheckCircle2 size={14} />}
                {k.aktif ? "Nonaktifkan" : "Aktifkan"}
              </Button>
              {anggota.length === 0 && (
                <Button variant="custom"
                  type="button"
                  className="md-btn md-btn--soft-danger"
                  onClick={() => setModal("del")}
                >
                  <Trash2 size={14} /> Hapus
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <ClassInfoCards kelas={k} hint={!hideStudents} />

      {!hideStudents && (
        <Card>
          <RosterHead title={`Anggota kelas (${anggota.length} siswa)`} tahun={k.tahun} />
          <DataTable columns={cols} rows={pg.slice} offset={pg.offset} empty="Belum ada siswa di kelas ini" />
          <Pagination {...pg} total={anggota.length} shown={pg.slice.length} unit="siswa" onPage={pg.setPage} />
        </Card>
      )}

      {modal && (
        <ConfirmModal
          name={k.nama}
          aktif={k.aktif}
          confirmTone={modal === "on" ? "success" : "danger"}
          confirmIcon={
            modal === "del" ? (
              <Trash2 size={14} />
            ) : modal === "off" ? (
              <Ban size={14} />
            ) : (
              <CheckCircle2 size={14} />
            )
          }
          title={
            modal === "del"
              ? "Hapus Kelas?"
              : modal === "off"
                ? "Nonaktifkan Kelas?"
                : "Aktifkan Kelas?"
          }
          description={
            modal === "del"
              ? "Penghapusan ini permanen dan tidak bisa dibatalkan."
              : modal === "off"
                ? "Data ini akan disembunyikan dari pilihan di fitur lain (Jadwal, Data Siswa), tapi riwayat tetap tersimpan."
                : undefined
          }
          descriptionTone={modal === "del" ? "danger" : "warning"}
          confirmLabel={
            modal === "del" ? "Hapus Permanen" : modal === "off" ? "Nonaktifkan" : "Aktifkan"
          }
          onClose={() => setModal(null)}
          onConfirm={async () => {
            if (modal === "del") {
              if (!await remove("kelas", k.id)) return;
              toast.show("Kelas berhasil dihapus");
              nav("/data-master/kelas");
            } else {
              if (!await save("kelas", { ...k, aktif: modal === "on" })) return;
              toast.show("Kelas berhasil disimpan");
              setModal(null);
            }
          }}
        />
      )}
    </div>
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
  const [sim, setSim] = useSim(...(id ? [] : ["tahun" as const]));
  const { kelas, save, tahun } = useMaster();
  const isStale = useStale("kelas") || sim === "stale";
  const existing = id ? kelas.find((k) => k.id === id) : undefined;

  const {
    control,
    register,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormVal>({
    resolver: zodResolver(schema),
    values: existing
      ? { nama: existing.nama, tingkat: String(existing.tingkat), aktif: existing.aktif }
      : { nama: "", tingkat: "", aktif: true },
  });

  if (id && !existing) {
    return <NotFound text="Kelas tidak ditemukan" to="/data-master/kelas" back="Daftar Kelas" />;
  }

  if (sim === "error") {
    return <Card><ListState sim={sim} entity="kelas">{null}</ListState></Card>;
  }

  const aktifVal = watch("aktif");

  const onSubmit = async (v: FormVal) => {
    if (isStale) return;
    if (kelas.some((k) => k.id !== id && norm(k.nama) === norm(v.nama))) {
      setError("nama", { message: "Nama Kelas sudah dipakai pada tahun ajaran ini" });
      return;
    }
    if (!await save("kelas", {
      id: existing?.id ?? newId("k"), yearId: existing?.yearId,
      nama: v.nama,
      tingkat: Number(v.tingkat),
      tahun: existing?.tahun ?? tahun.find(t => t.aktif)?.nama ?? "",
      waliKelas: existing?.waliKelas ?? null,
      aktif: v.aktif,
    }, (message) => setError("root.server", { message }))) return;
    toast.show("Kelas berhasil disimpan");
    nav("/data-master/kelas");
  };

  return (
    <FormPageShell
      backTo="/data-master/kelas"
      title={existing ? "Ubah Data Kelas" : "Tambah Kelas"}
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
            Nama Kelas <span className="md-field__req">*</span>
          </label>
          <Input
            type="text"
            placeholder="Contoh : X RPL 1"
            containerClassName="mb-0"
            error={errors.nama?.message}
            {...register("nama")}
          />
        </div>

        <div className="md-field">
          <label className="md-field__label">
            Tingkat <span className="md-field__req">*</span>
          </label>
          <Controller
            name="tingkat"
            control={control}
            render={({ field, fieldState }) => (
              <Dropdown
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                triggerRef={field.ref}
                placeholder="Pilih Tingkat"
                error={fieldState.error?.message}
                options={["10", "11", "12"].map((value) => ({ value, label: value }))}
              />
            )}
          />
        </div>

        <div className="md-field">
          <label className="md-field__label">
            Tahun Ajaran <span className="md-field__req">*</span>
          </label>
          <div className="md-field__locked-wrap">
            <div className="md-field__input md-field__input--locked md-field__input--static">
              {(existing?.tahun ?? tahun.find(t => t.aktif)?.nama ?? "").replace("/", " / ")}
            </div>
            <Lock size={14} className="md-field__lock-icon" />
          </div>
          <div className="md-field__hint">
            <Info size={13} /> Otomatis mengikuti tahun ajaran yang aktif
          </div>
        </div>

        <ToggleSwitch
          label="Status Aktif"
          checked={aktifVal}
          onChange={(next) => setValue("aktif", next)}
        />

        <div className="md-form-actions">
          <Button variant="custom"
            type="button"
            className="md-btn md-btn--outline"
            onClick={() => nav("/data-master/kelas")}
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

// ---------- Peran terbatas: Guru Mapel, Wali Kelas, Siswa ----------
export function KelasDiajar() {
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const taughtIds = useMaster(s => s.taughtIds);
  const { kelas } = useMaster();
  const [sim] = useSim("kelas", "taughtIds");
  const [q, setQ] = useState("");
  const [tf, setTf] = useState("");

  const rows = kelas.filter(
    (k) =>
      (demo ? KELAS_DIAJAR_SAYA : taughtIds).includes(k.id) &&
      (!q || norm(k.nama).includes(norm(q))) &&
      (!tf || String(k.tingkat) === tf),
  );

  const cols: Column<Kelas>[] = [
    { header: "Nama Kelas", primary: true, render: (k) => k.nama },
    { header: "Tingkat", align: "center", render: (k) => k.tingkat },
    { header: "Tahun Ajaran", align: "center", render: (k) => k.tahun },
    { header: "Wali Kelas", align: "center", render: (k) => k.waliKelas ?? "-" },
    {
      header: "Aksi",
      render: (k) => (
        <Link to={`/kelas-diajar/${k.id}`} className="md-btn md-btn--outline md-btn--sm">
          Detail <ChevronRight size={14} />
        </Link>
      ),
    },
  ];

  return (
    <div className="md-page md-page--list">
      <PageHeader title="Kelas yang Diajar" />
      <FilterBar>
        <SearchBox value={q} onChange={setQ} placeholder="Cari nama kelas..." />
        <FilterSelect
          label="Tingkat"
          value={tf}
          onChange={setTf}
          options={["10", "11", "12"].map((v) => ({ value: v, label: `Tingkat ${v}` }))}
        />
      </FilterBar>
      <Card>
        <ListState sim={sim} entity="kelas" emptyText="Belum ada kelas yang diajar" headers={cols}>
          <DataTable columns={cols} rows={rows} empty="Kelas tidak ditemukan" />
        </ListState>
      </Card>
    </div>
  );
}

export function SiswaKelasSaya() {
  const classId = useMaster(currentClassId);
  const { siswa, kelas } = useMaster();
  const [sim] = useSim("kelas", "siswa");
  const [q, setQ] = useState("");
  const k = kelas.find((x) => x.id === classId);
  const rows = siswa.filter(
    (s) =>
      s.kelasId === classId &&
      (!q || norm(s.nama).includes(norm(q)) || s.nisn.includes(q)),
  );
  const total = siswa.filter((s) => s.kelasId === classId).length;
  const pg = usePaged(rows, q);
  const cols: Column<Siswa>[] = [
    { header: "NO", render: () => null },
    { header: "Nama", primary: true, render: (s) => s.nama },
    { header: "NISN", align: "center", render: (s) => s.nisn },
    { header: "Status", align: "center", badge: true, render: (s) => <StatusBadge aktif={s.aktif} /> },
  ];

  return (
    <div className="md-page md-page--list">
      <PageHeader title="Siswa Kelas" />
      <div className="md-tabs">
        <span className="md-tab is-active">Siswa Kelas</span>
        <Link to="/kelas" className="md-tab">
          Anggota &amp; Siswa Inti
        </Link>
      </div>
      <FilterBar>
        <SearchBox value={q} onChange={setQ} placeholder="Cari nama atau NISN..." />
      </FilterBar>
      <Card>
        {k && <RosterHead title={`Siswa kelas (${total} siswa)`} tahun={k.tahun} />}
        <ListState sim={sim} entity="siswa" emptyText="Belum ada siswa di kelas ini" headers={cols}>
          <DataTable
            columns={cols}
            rows={pg.slice}
            offset={pg.offset}
            empty={!k ? "Anda belum ditugaskan sebagai wali kelas" : total ? "Siswa tidak ditemukan" : "Belum ada siswa di kelas ini"}
          />
          <Pagination {...pg} total={rows.length} shown={pg.slice.length} unit="siswa" onPage={pg.setPage} />
        </ListState>
      </Card>
    </div>
  );
}
