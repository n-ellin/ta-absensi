import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Info, TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/Toast";
import { useDummySession } from "@/core/dummy/session";
import { newId, useMaster, type TahunAjaran } from "../data/store";
import {
  BackLink, ButtonLink, Card, ConfirmModal, DataTable, ListState, NotFound, PageHeader,
  SimSwitch, StaleBanner, StatusBadge, norm, useSim, type Column,
} from "../components/common";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export function TahunAjaranList() {
  const { tahun, remove } = useMaster();
  const isAdmin = useDummySession((s) => s.hasRole("admin"));
  const [sim] = useSim();
  const toast = useToast();
  const [delTarget, setDelTarget] = useState<TahunAjaran | null>(null);
  const [delErr, setDelErr] = useState<string | null>(null);

  const cols: Column<TahunAjaran>[] = [
    { header: "Tahun Ajaran", primary: true, render: (t) => t.nama },
    { header: "Semester", render: (t) => t.semester },
    { header: "Tanggal Mulai - Selesai", render: (t) => `${fmtDate(t.mulai)} - ${fmtDate(t.selesai)}` },
    { header: "Status", badge: true, render: (t) => <StatusBadge aktif={t.aktif} /> },
    ...(isAdmin
      ? [
          {
            header: "Aksi",
            render: (t: TahunAjaran) => (
              <div className="d-flex flex-wrap gap-1">
                <Link to={`/data-master/tahun-ajaran/${t.id}/ubah`} className="btn btn-sm btn-outline-secondary">Ubah</Link>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => {
                    if (t.terkait) {
                      setDelErr("Tahun ajaran memiliki data terkait dan tidak dapat dihapus");
                    } else {
                      setDelErr(null);
                      setDelTarget(t);
                    }
                  }}
                >
                  Hapus
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        title="Daftar Tahun Ajaran"
        subtitle={
          isAdmin
            ? "Gunakan hanya untuk setup awal sistem atau pemulihan data"
            : "Tahun ajaran aktif menentukan kalender presensi, perwalian kelas, dan pembukuan jurnal harian sekolah."
        }
        action={
          <>
            <SimSwitch options={["loading", "empty", "error"]} />
            {isAdmin && <ButtonLink to="/data-master/tahun-ajaran/tambah">Tambah Tahun Ajaran</ButtonLink>}
          </>
        }
      />
      {!isAdmin && (
        <Alert variant="info" icon={<Info size={16} />} className="small">
          Pembuatan tahun ajaran baru dan kenaikan kelas dilakukan lewat tombol Next Semester / Naik Kelas (Epic 10). Koreksi metadata manual Tahun Ajaran dilakukan oleh Admin.
        </Alert>
      )}
      {delErr && <Alert variant="danger" icon={<TriangleAlert size={16} />} className="small">{delErr}</Alert>}
      <Card>
        <ListState sim={sim} entity="tahun ajaran">
          <DataTable columns={cols} rows={tahun} empty="Tahun ajaran tidak ditemukan" />
        </ListState>
      </Card>
      {delTarget && (
        <ConfirmModal
          open
          name={delTarget.nama}
          aktif={delTarget.aktif}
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
    </>
  );
}

const schema = z
  .object({
    nama: z.string().trim().min(1, "Nama tahun ajaran wajib diisi"),
    semester: z.string().min(1, "Semester wajib dipilih"),
    mulai: z.string().min(1, "Tanggal mulai wajib diisi"),
    selesai: z.string().min(1, "Tanggal selesai wajib diisi"),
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

  const { register, handleSubmit, setError, formState: { errors } } = useForm<FormVal>({
    resolver: zodResolver(schema),
    defaultValues: existing
      ? { nama: existing.nama, semester: existing.semester, mulai: existing.mulai, selesai: existing.selesai, aktif: existing.aktif }
      : { nama: "", semester: "", mulai: "", selesai: "", aktif: true },
  });

  if (id && !existing) return <NotFound text="Tahun ajaran tidak ditemukan" to="/data-master/tahun-ajaran" back="Kembali ke Daftar Tahun Ajaran" />;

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
      selesai: v.selesai,
      aktif: v.aktif,
      terkait: existing?.terkait ?? false,
    });
    toast.show("Tahun ajaran berhasil disimpan");
    nav("/data-master/tahun-ajaran");
  };

  return (
    <>
      <BackLink to="/data-master/tahun-ajaran">Kembali ke Daftar Tahun Ajaran</BackLink>
      <PageHeader
        title={existing ? "Ubah Tahun Ajaran" : "Tambah Tahun Ajaran"}
        action={existing ? <SimSwitch options={["stale"]} /> : undefined}
      />
      <Card>
        {sim === "stale" && <StaleBanner onReload={() => setSim("")} />}
        <form onSubmit={handleSubmit(onSubmit)} style={{ maxWidth: 520 }} noValidate>
          <Input label="Nama Tahun Ajaran" placeholder="Contoh: 2027/2028" error={errors.nama?.message} {...register("nama")} />
          <Select
            label="Semester"
            placeholder="Pilih semester"
            error={errors.semester?.message}
            options={[{ value: "Semester 1", label: "Semester 1" }, { value: "Semester 2", label: "Semester 2" }]}
            {...register("semester")}
          />
          <div className="row g-2">
            <div className="col-sm-6">
              <Input type="date" label="Tanggal Mulai" error={errors.mulai?.message} {...register("mulai")} />
            </div>
            <div className="col-sm-6">
              <Input type="date" label="Tanggal Selesai" error={errors.selesai?.message} {...register("selesai")} />
            </div>
          </div>
          <div className="form-check form-switch mb-3">
            <input className="form-check-input" type="checkbox" id="ta-aktif" {...register("aktif")} />
            <label className="form-check-label small" htmlFor="ta-aktif">Jadikan Tahun Ajaran Aktif</label>
          </div>
          <div className="d-flex gap-2" style={{ maxWidth: 280 }}>
            <Button type="button" variant="outline" onClick={() => nav("/data-master/tahun-ajaran")}>Batal</Button>
            <Button type="submit" disabled={sim === "stale"}>Simpan</Button>
          </div>
        </form>
      </Card>
    </>
  );
}
