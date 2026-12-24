import { Alert } from "@/components/ui/Alert";
import { Dropdown } from "@/components/ui/Dropdown";
import { ErrorText } from "@/components/ui/ErrorText";
import { Input } from "@/components/ui/Input";
import {
  CircleAlert,
  CircleCheck,
  Info,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  UserMinus,
  UserCheck,
  UserX,
} from "lucide-react";
import { useAccountActions } from "../hooks/useAccountActions";
import { reasonOptions, type Account, type AccountAction } from "../types";
import { RoleOptions, RoleTags } from "./Roles";
import { labels } from "../roles";
import { Dialog, Actions, Initials } from "./Dialog";

const access = {
  admin:
    "Beranda, Jadwal, Rekap absensi, Kegiatan sekolah, Kehadiran guru, Rekap jurnal, Data master, Manajemen akun, Migrasi, Log aktivitas",
  waka_kurikulum:
    "Jadwal, Data master, Manajemen wali kelas, Migrasi tahun ajaran",
  waka_kesiswaan: "Absensi siswa, Kegiatan sekolah, Rekap absensi",
  guru_mapel:
    "Jadwal mengajar, Scan QR kehadiran, Form ceklis absensi, Jurnal mengajar",
};
type Props = {
  account: Account;
  action: AccountAction;
  onClose: () => void;
  deactivate: () => void;
};

export function AccountDialogs({
  account: a,
  action,
  onClose,
  deactivate,
}: Props) {
  const f = useAccountActions(a, action, onClose);
  const closeUnlessSaving = () => { if (!f.saving) onClose(); };
  const error = f.error && !f.reasonError && !f.rolesError && (
    <Alert className="ac-alert" icon={<CircleAlert />}>
      {f.error}
    </Alert>
  );
  const deleting = action === "delete";
  const hasHistory = deleting && !!a.history && !!f.error && a.active;
  const verb = a.active ? "Nonaktifkan" : "Aktifkan";
  if (action === "roles")
    return (
      <Dialog title="Kelola Peran" icon={<ShieldCheck />} drawer onClose={closeUnlessSaving}>
        {(close) => (
          <>
            <div className="ac-body">
              {f.student ? (
                <>
                  <Alert variant="info" icon={<Info size={16} />}>
                    Peran akun siswa tidak dapat diubah dari halaman ini dan
                    tidak dapat digabung dengan peran staf.
                  </Alert>
                  <div className="ac-box ac-between">
                    <RoleTags roles={a.roles} detail />
                    <small>Otomatis dari registrasi</small>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    Pilih satu atau beberapa Peran operasional yang diberikan
                    kepada staf ini.
                  </p>
                  <RoleOptions
                    self={f.self}
                    value={f.roles}
                    onChange={(v) => {
                      f.setRoles(v);
                      f.setError("");
                    }}
                  />
                  <ErrorText message={f.rolesError} />
                  {f.self && (
                    <small>
                      Tidak dapat mengubah peran Admin pada akun sendiri
                    </small>
                  )}
                  <hr />
                  {a.roles.includes("wali_kelas") && (
                    <>
                      Peran lain (dikelola di luar halaman ini)
                      <div className="ac-box ac-between">
                        <RoleTags roles={["wali_kelas"]} detail />
                        <small>Diatur di Manajemen Wali Kelas</small>
                      </div>
                    </>
                  )}
                  {error}
                  <div className="ac-box">
                    <strong>Akses gabungan akun ini setelah perubahan:</strong>
                    {f.roles.length ? (
                      <ul className="mb-0 ps-3">
                        {f.roles.map((r) => (
                          <li key={r}>
                            {labels[r] ?? r}
                            {access[r as keyof typeof access] && ": " + access[r as keyof typeof access]}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 mb-0">Belum ada peran dipilih</p>
                    )}
                  </div>
                </>
              )}
            </div>
            <Actions
              close={close}
              confirm={f.student ? undefined : f.submit}
              saving={f.saving}
              label="Simpan"
              disabled={f.rejected}
            />
            {f.confirm && (
              <Dialog
                title="Cabut Peran?"
                icon={<UserMinus />}
                onClose={() => { if (!f.saving) f.setConfirm(false); }}
              >
                {(cancel) => (
                  <>
                    <p>
                      Yakin mencabut peran{" "}
                      {f.revoked.map((r) => labels[r]).join(", ")} dari akun
                      ini?
                    </p>
                    <div className="ac-box">
                      <div className="ac-between">
                        Nama akun <strong>{a.name}</strong>
                      </div>
                      <hr />
                      <div className="ac-between">
                        Peran yang dicabut <RoleTags roles={f.revoked} />
                      </div>
                    </div>
                    <Alert className="ac-alert" icon={<TriangleAlert />}>
                      Akses dari peran ini langsung ditutup pada permintaan
                      berikutnya, tanpa pengguna perlu masuk ulang.
                    </Alert>
                    <Actions
                      close={cancel}
                      confirm={f.submit}
                      saving={f.saving}
                      danger
                      disabled={f.rejected}
                      label="Ya, Cabut"
                    />
                  </>
                )}
              </Dialog>
            )}
          </>
        )}
      </Dialog>
    );
  return (
    <Dialog
      title={deleting ? "Hapus Akun" : verb + " Akun?"}
      icon={deleting ? <Trash2 /> : a.active ? <UserX /> : <UserCheck />}
      wide={!deleting}
      onClose={closeUnlessSaving}
    >
      {(close) => (
        <>
          {deleting && (
            <Alert className="ac-alert" icon={<TriangleAlert />}>
              Penghapusan ini permanen dan tidak bisa dibatalkan. Hanya bisa
              dilakukan jika akun belum memiliki riwayat apa pun.
            </Alert>
          )}
          <div className={"ac-summary " + (deleting ? "my-3" : "ac-box")}>
            <Initials name={a.name} />
            <div>
              <div className={deleting ? "d-grid gap-1" : "ac-tags"}>
                <strong>{a.name}</strong>
                <RoleTags roles={a.roles} detail />
              </div>
              {!deleting && <small>{a.email}</small>}
              {!a.active && a.nisn && (
                <small className="d-block">{a.nisn}</small>
              )}
            </div>
          </div>
          {deleting ? (
            <Input
              label="Ketik ulang surel akun untuk konfirmasi"
              containerClassName="mb-0"
              placeholder={"contoh: " + a.email}
              value={f.email}
              onChange={(e) => f.setEmail(e.target.value)}
              rightElement={
                f.email === a.email && (
                  <span className="px-3 text-success">
                    <CircleCheck size={16} aria-label="Surel cocok" />
                  </span>
                )
              }
            />
          ) : (
            a.active && (
              <>
                <Dropdown
                  label="Alasan Menonaktifkan *"
                  placeholder="Pilih alasan"
                  error={f.reasonError}
                  value={f.reason}
                  onChange={(value) => {
                    f.setReason(value);
                    f.setError("");
                  }}
                  options={reasonOptions(f.student)}
                />
                {!!a.scheduled && (
                  <Alert
                    variant="warning"
                    className="ac-alert"
                    icon={<TriangleAlert size={16} />}
                  >
                    Guru ini masih memiliki {a.scheduled} jadwal mengajar aktif
                    pada tahun ajaran berjalan. Disarankan mengalihkan jadwal di
                    Jadwal Mengajar terlebih dahulu sebelum menonaktifkan akun
                    agar kelas tidak kehilangan pengampu.
                  </Alert>
                )}
                <Alert className="ac-alert" icon={<TriangleAlert />}>
                  Akun tidak akan bisa login dan seluruh sesi aktifnya langsung
                  berakhir.
                </Alert>
              </>
            )
          )}
          {error}
          {hasHistory ? (
            <Actions
              close={close}
              confirm={deactivate}
              label={
                <>
                  <UserX size={16} /> Nonaktifkan akun ini
                </>
              }
            />
          ) : (
            <Actions
              close={close}
              confirm={f.submit}
              saving={f.saving}
              label={
                deleting ? (
                  "Hapus Permanen"
                ) : a.active ? (
                  verb
                ) : (
                  <>
                    <UserCheck size={16} /> {verb}
                  </>
                )
              }
              danger={deleting || a.active}
              disabled={(deleting && f.email !== a.email) || f.rejected}
            />
          )}
        </>
      )}
    </Dialog>
  );
}
