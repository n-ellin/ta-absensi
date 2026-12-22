import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { Shield, Trash2, UserMinus, UserCheck, UserX } from "lucide-react";
import {
  InfoCallout,
  WarnCallout,
} from "@/features/master-data/components/common";
import { useAccountActions } from "../hooks/useAccountActions";
import type { Account, AccountAction } from "../types";
import { RoleOptions, RoleTags } from "./Roles";
import { labels } from "../roles";
import { Dialog, Actions } from "./Dialog";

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
  const error = f.error && (
    <div role="alert" className="ac-alert">
      {f.error}
    </div>
  );
  const deleting = action === "delete";
  const verb = a.active ? "Nonaktifkan" : "Aktifkan";
  if (action === "roles")
    return (
      <Dialog title="Kelola Peran" icon={<Shield />} drawer onClose={onClose}>
        {(close) => (
          <>
            <div className="ac-body">
              {f.student ? (
                <>
                  <InfoCallout>
                    Peran akun siswa tidak dapat diubah dari halaman ini dan
                    tidak dapat digabung dengan peran staf.
                  </InfoCallout>
                  <div className="ac-box ac-between">
                    <RoleTags roles={a.roles} detail />
                    Otomatis dari registrasi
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
                  {f.self && (
                    <small>
                      Tidak dapat mengubah peran Admin pada akun sendiri
                    </small>
                  )}
                  {a.roles.includes("wali_kelas") && (
                    <>
                      <hr />
                      Peran lain (dikelola di luar halaman ini)
                      <div className="ac-box ac-between">
                        <RoleTags roles={["wali_kelas"]} detail />
                        Diatur di Manajemen Wali Kelas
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
                      <p>Belum ada peran dipilih</p>
                    )}
                  </div>
                </>
              )}
            </div>
            <Actions
              close={close}
              confirm={f.student ? undefined : f.submit}
              label="Simpan"
            />
            {f.confirm && (
              <Dialog
                title="Cabut Peran?"
                icon={<UserMinus />}
                onClose={() => f.setConfirm(false)}
              >
                {(cancel) => (
                  <>
                    Yakin mencabut peran{" "}
                    {f.revoked.map((r) => labels[r]).join(", ")} dari akun ini?
                    <div className="ac-box">
                      <div className="ac-between">
                        Nama akun <strong>{a.name}</strong>
                      </div>
                      <div className="ac-between">
                        Peran yang dicabut <RoleTags roles={f.revoked} />
                      </div>
                    </div>
                    <div className="ac-alert">
                      Akses dari peran ini langsung ditutup pada permintaan
                      berikutnya, tanpa pengguna perlu masuk ulang.
                    </div>
                    <Actions
                      close={cancel}
                      confirm={f.submit}
                      danger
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
      onClose={onClose}
    >
      {(close) => (
        <>
          {deleting && (
            <div className="ac-alert">
              Penghapusan ini permanen dan tidak bisa dibatalkan. Hanya bisa
              dilakukan jika akun belum memiliki riwayat apa pun.
            </div>
          )}
          <div className="ac-box d-flex align-items-center gap-2">
            <span className="ac-avatar">
              {a.name
                .split(" ")
                .slice(0, 2)
                .map((n) => n[0])
                .join("")}
            </span>
            <div>
              <div className="ac-tags">
                <strong>{a.name}</strong>
                <RoleTags roles={a.roles} />
              </div>
              {!deleting && <small>{a.email}</small>}
            </div>
          </div>
          {deleting ? (
            <label className="d-block">
              Ketik ulang surel akun untuk konfirmasi
              <Input
                className="mt-1"
                containerClassName="mb-0"
                placeholder={"contoh: " + a.email}
                value={f.email}
                onChange={(e) => f.setEmail(e.target.value)}
              />
            </label>
          ) : (
            a.active && (
              <>
                <Dropdown
                  label="Alasan Menonaktifkan *"
                  placeholder="Pilih alasan"
                  value={f.reason}
                  onChange={(value) => {
                    f.setReason(value);
                    f.setError("");
                  }}
                  options={["Lulus", "Keluar / Mutasi", "Lainnya / Manual Admin"].map(
                    (value) => ({ value, label: value }),
                  )}
                />
                {!!a.scheduled && (
                  <WarnCallout>
                    Guru ini masih memiliki {a.scheduled} jadwal mengajar aktif
                    pada tahun ajaran berjalan. Disarankan mengalihkan jadwal di
                    Jadwal Mengajar terlebih dahulu sebelum menonaktifkan akun
                    agar kelas tidak kehilangan pengampu.
                  </WarnCallout>
                )}
                <div className="ac-alert">
                  Akun tidak akan bisa login dan seluruh sesi aktifnya langsung
                  berakhir.
                </div>
              </>
            )
          )}
          {error}
          {deleting && a.history && f.error && a.active && (
            <Button variant="custom" className="md-btn md-btn--outline" onClick={deactivate}>
              Nonaktifkan akun ini
            </Button>
          )}
          <Actions
            close={close}
            confirm={f.submit}
            label={deleting ? "Hapus Permanen" : verb}
            danger={deleting || a.active}
            disabled={deleting && f.email !== a.email}
          />
        </>
      )}
    </Dialog>
  );
}
