import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Info, TriangleAlert, UserCheck } from "lucide-react";
import { Input } from "@/components/ui/Input";
import {
  BackLink,
  ButtonLink,
  NotFound,
  StaleBanner,
} from "@/features/master-data/components/common";
import { useAccountForm } from "../hooks/useAccountForm";
import { Actions, Dialog, Initials } from "../components/Dialog";
import { RoleOptions } from "../components/Roles";
import { base, isStudent } from "../types";

export function AccountForm() {
  const f = useAccountForm();
  const a = f.account;
  if (f.id && (!a || f.sim === "noaccount"))
    return (
      <NotFound
        text="Akun tidak ditemukan"
        hint="Akun ini mungkin sudah dihapus atau alamat yang dibuka salah."
        to={base}
        back="Kembali ke Daftar Akun"
      />
    );
  if (a && isStudent(a))
    return (
      <NotFound
        text="Data siswa dikelola di Data Master Siswa"
        hint=""
        to={f.back}
        back="Kembali"
      />
    );
  return (
    <>
      {a && <BackLink to={f.back} />}
      <div className={"md-form-shell ac-form" + (a ? " ac-form--edit" : "")}>
        <h1 className={"page-header__title" + (!a ? " text-center" : "")}>
          {a ? "Ubah Data Akun — " + a.name : "Tambah Akun Staf"}
        </h1>
        <form
          className="md-form-card"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            f.submit();
          }}
        >
          {f.sim === "stale" && <StaleBanner onReload={f.reload} />}
          {f.rejection?.kind === "stale" ? (
            <StaleBanner onReload={f.reload} />
          ) : f.rejection ? (
            <Alert variant="danger" icon={<TriangleAlert size={16} />}>
              {f.rejection.message}
            </Alert>
          ) : null}
          {(["name", "email"] as const).map((key) => (
            <div className="md-field" key={key}>
              <label className="md-field__label" htmlFor={key}>
                {key === "name" ? "Nama Lengkap" : "Surel"}
              </label>
              <Input
                id={key}
                type={key === "name" ? "text" : "email"}
                required
                aria-invalid={!!f.errors?.[key]}
                aria-describedby={key + "-error"}
                placeholder={
                  key === "name"
                    ? "Masukkan nama lengkap"
                    : "nama@sekolah.sch.id"
                }
                value={f[key]}
                onChange={(e) =>
                  (key === "name" ? f.setName : f.setEmail)(e.target.value)
                }
                containerClassName="mb-0"
                className={f.errors?.[key] ? "is-invalid" : ""}
              />
              <div id={key + "-error"} className="md-field__error" role="alert">
                {f.errors?.[key]}
              </div>
            </div>
          ))}
          {a ? (
            !f.errors?.email && (
              <small className="ac-note ac-warning">
                <TriangleAlert size={14} />
                Mengubah surel akan memutus tautan akun Google yang lama
              </small>
            )
          ) : (
            <>
              <fieldset className="md-field">
                <legend className="md-field__label">
                  Pilih Peran (boleh lebih dari satu)
                </legend>
                <RoleOptions value={f.roles} onChange={f.setRoles} />
                <div className="md-field__hint">
                  <Info size={14} /> Peran Wali Kelas diatur lewat Manajemen
                  Wali Kelas
                </div>
                {f.errors?.roles && (
                  <div className="md-field__error" role="alert">
                    {f.errors.roles}
                  </div>
                )}
              </fieldset>
              <Alert variant="info" icon={<Info size={16} />}>
                Pengguna akan membuat kata sandi sendiri lewat menu lupa kata
                sandi, atau langsung masuk pakai akun Google dengan surel yang
                sama.
              </Alert>
            </>
          )}
          <footer className="md-form-actions">
            {f.saving ? (
              <Button variant="custom" type="button" className="md-btn md-btn--outline" disabled>
                Batal
              </Button>
            ) : (
              <ButtonLink outline to={f.back}>
                Batal
              </ButtonLink>
            )}
            <Button variant="custom" className="md-btn md-btn--primary" isLoading={f.saving} disabled={f.blocked}>
              {f.saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </footer>
        </form>
      </div>
      {a && f.confirm && (
        <Dialog
          title="Ubah Surel Akun?"
          icon={<UserCheck />}
          wide
          onClose={() => f.setConfirm(false)}
        >
          {(close) => (
            <>
              <div className="ac-box ac-summary">
                <Initials name={a.name} />
                <div>
                  <strong>{a.name}</strong>
                  <div>Surel lama: {a.email}</div>
                  <div>Surel baru: {f.email.trim().toLowerCase()}</div>
                </div>
              </div>
              <Alert variant="warning" icon={<TriangleAlert size={16} />}>
                Mengubah surel akan memutus tautan akun Google yang lama, dan
                kode OTP berikutnya dikirim ke surel baru.
              </Alert>
              {f.rejection && (
                <Alert variant="danger" icon={<TriangleAlert size={16} />}>
                  {f.rejection.message}
                </Alert>
              )}
              <Actions
                close={close}
                confirm={f.commit}
                disabled={!!f.rejection}
                saving={f.saving}
                label={
                  <>
                    <UserCheck size={16} /> Ya, Ubah Surel
                  </>
                }
              />
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
