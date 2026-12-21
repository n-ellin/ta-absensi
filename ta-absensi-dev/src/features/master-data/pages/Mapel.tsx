import { Button } from "@/components/ui/Button";
import { useHasRole } from "@/core/dummy/session";
import { useAuthStore } from "@/core/store/authStore";
import { useState } from "react";
import { Input } from "@/components/ui/Input";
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
  useDebouncedValue,
  usePaged,
  useServerList,
  useSim,
  type Column,
} from "../components/common";

import { masterDataService } from "../services/masterDataService";

type Action = { kind: "off" | "on" | "del" | "fail"; m: Mapel } | null;

export function MapelList() {
  const { mapel, save, remove } = useMaster();
  const canWrite = useHasRole("admin", "waka_kurikulum");
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [sim] = useSim();
  const toast = useToast();
  const [q, setQ] = useState("");
  const dq = useDebouncedValue(q.trim(), 300);
  const [sf, setSf] = useState("");
  const [act, setAct] = useState<Action>(null);

  const rows = demo
    ? mapel.filter(
        (m) =>
          (!q || norm(m.nama).includes(norm(q)) || norm(m.kode).includes(norm(q))) &&
          (!sf || String(m.aktif) === sf),
      )
    : [];
  const demoPg = usePaged(rows, `${q}|${sf}`);
  const srvPg = useServerList(
    !demo,
    (page, limit) =>
      masterDataService.listSubjectsPage({
        page,
        limit,
        q: dq || undefined,
        status: sf === "true" ? "active" : sf === "false" ? "inactive" : undefined,
      }),
    `${token ?? ""}|${dq}|${sf}|${mapel.length}`,
  );
  const pg = demo ? demoPg : srvPg;
  const done = (msg: string) => {
    toast.show(msg);
    setAct(null);
  };

  const cols: Column<Mapel>[] = [
    { header: "NO", render: () => null },
    { header: "Kode", primary: true, render: (m) => m.kode },
    { header: "Nama", primary: true, render: (m) => m.nama },
    { header: "Status", align: "center", badge: true, render: (m) => <StatusBadge aktif={m.aktif} /> },
    ...(canWrite ? [{
      header: "Aksi",
      render: (m) => (
        <div className="md-aksi-group">
          <Link
            to={`/data-master/mata-pelajaran/${m.id}/ubah`}
            className="md-btn md-btn--outline md-btn--sm"
          >
            <Pencil size={13} /> Ubah
          </Link>
          <Button variant="custom"
            type="button"
            className="md-btn md-btn--outline md-btn--sm"
            onClick={() => setAct({ kind: m.aktif ? "off" : "on", m })}
          >
            {m.aktif ? <Ban size={13} /> : <CheckCircle2 size={13} className="text-success" />}
            {m.aktif ? "Nonaktifkan" : "Aktifkan"}
          </Button>
          {(!m.dipakai || !m.aktif) && (
            <Button variant="custom"
              type="button"
              className="md-btn md-btn--icon-danger"
              aria-label={`Hapus ${m.nama}`}
              onClick={() => setAct({ kind: m.dipakai ? "fail" : "del", m })}
            >
              <Trash2 size={14} />
            </Button>
          )}
        </div>
      ),
    }] : []),
  ];

  return (
    <div className="md-page">
      <PageHeader
        title="Daftar Mata Pelajaran"
        action={
          canWrite ? (
            <ButtonLink to="/data-master/mata-pelajaran/tambah" plus>
              Tambah Mata Pelajaran
            </ButtonLink>
          ) : undefined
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
          onConfirm={async () => {
            if (act.kind === "del") {
              if (!await remove("mapel", act.m.id)) return;
              return done("Mata pelajaran berhasil dihapus");
            }
            if (!await save("mapel", { ...act.m, aktif: act.kind === "on" })) return;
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
  const { mapel, save } = useMaster();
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
    formState: { errors, isSubmitting },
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

  const onSubmit = async (v: FormValues) => {
    if (sim === "stale") return;
    if (mapel.some((m) => m.id !== data?.id && norm(m.kode) === norm(v.kode))) {
      return setError("kode", { message: "Kode sudah terdaftar" });
    }
    if (!await save("mapel", {
      id: data?.id ?? newId("m"),
      dipakai: data?.dipakai ?? false,
      kode: v.kode.trim(),
      nama: v.nama.trim(),
      aktif: v.aktif,
    })) return;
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
          <Input
            type="text"
            placeholder="Contoh: MTK-10"
            containerClassName="mb-0"
            className={errors.kode ? "is-invalid" : ""}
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
          <Input
            type="text"
            placeholder="Contoh: Matematika"
            containerClassName="mb-0"
            className={errors.nama ? "is-invalid" : ""}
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
          <Button variant="custom"
            type="button"
            className="md-btn md-btn--outline"
            onClick={() => nav("/data-master/mata-pelajaran")}
          >
            Batal
          </Button>
          <Button variant="custom" type="submit" className="md-btn md-btn--primary" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </form>
    </FormPageShell>
  );
}

// Guru mapel: mata pelajaran saya (hanya lihat)
export function MapelSaya() {
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const uid = useAuthStore(s => s.user?.id);
  const ownSubjects = useMaster(s => s.guru.find(g => g.userId === String(uid))?.mapelIds);
  const { mapel } = useMaster();
  const [sim] = useSim();
  const [q, setQ] = useState("");
  const rows = mapel.filter(
    (m) =>
      (demo ? GURU_MAPEL_SAYA : ownSubjects ?? []).includes(m.id) &&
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
