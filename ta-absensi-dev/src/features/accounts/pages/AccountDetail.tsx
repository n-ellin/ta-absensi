import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Archive,
  History,
  LockKeyhole,
  Pencil,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserRound,
  UserX,
  TriangleAlert,
} from "lucide-react";
import {
  BackLink,
  Card,
  ListState,
  NotFound,
  StatusBadge,
  useSim,
} from "@/features/master-data/components/common";
import { useAccount } from "../hooks/useAccounts";
import { AccountDialogs } from "../components/AccountDialogs";
import { RoleTags } from "../components/Roles";
import { base, isStudent, reasonLabel, type AccountAction } from "../types";

export function AccountDetail() {
  const { account: a, self } = useAccount();
  const [action, setAction] = useState<AccountAction | null>(null);
  const [sim] = useSim();
  if (!a || sim === "noaccount")
    return (
      <NotFound
        text="Akun tidak ditemukan"
        hint="Akun ini mungkin sudah dihapus atau alamat yang dibuka salah."
        to={base}
        back="Kembali ke Daftar Akun"
      />
    );
  const student = isStudent(a);
  const hint = self
    ? "Tidak dapat melakukan aksi ini pada akun sendiri"
    : undefined;
  return (
    <div className="md-page ac-detail">
      <BackLink to={base} current={a.name}>
        Daftar akun
      </BackLink>
      <ListState sim={sim} entity="akun">
        <div className="ac-between">
          <div className="ac-tags">
            <h1 className="page-header__title">{a.name}</h1>
            <StatusBadge aktif={a.active} />
            {a.archived && (
              <span className="md-tag-pill">
                <Archive size={14} /> Arsip
              </span>
            )}
          </div>
          <div className="ac-tags">
            {student ? (
              <Tooltip text="Data siswa dikelola di Data Master Siswa">
                <Button variant="custom" className="md-btn md-btn--outline" disabled>
                  <Pencil size={16} /> Ubah
                </Button>
              </Tooltip>
            ) : (
              <Link
                className="md-btn md-btn--outline"
                to={base + "/" + a.id + "/ubah"}
              >
                <Pencil size={16} /> Ubah
              </Link>
            )}
            <Tooltip text={hint}>
              <Button variant="custom"
                className={
                  "md-btn " + (a.active ? "ac-warn-btn" : "md-btn--primary")
                }
                disabled={self}
                onClick={() => setAction("status")}
              >
                {a.active ? (
                  <>
                    <UserX size={16} /> Nonaktifkan
                  </>
                ) : (
                  <>
                    <UserCheck size={16} /> Aktifkan
                  </>
                )}
              </Button>
            </Tooltip>
            <Button variant="custom"
              className="md-btn md-btn--outline"
              onClick={() => setAction("roles")}
            >
              <Shield size={16} /> Kelola Peran
            </Button>
            {!student && (
              <Tooltip text={hint}>
                <Button variant="custom"
                  className="md-btn md-btn--outline ac-delete"
                  disabled={self}
                  onClick={() => setAction("delete")}
                >
                  <Trash2 size={16} /> Hapus Akun
                </Button>
              </Tooltip>
            )}
          </div>
        </div>
        {a.archived && (
          <small className="ac-note">
            <History size={14} />
            Diarsipkan otomatis{a.archivedAt ? ` pada ${a.archivedAt}` : ""} karena
            sudah 1 bulan nonaktif sejak lulus
          </small>
        )}
        <div className="ac-columns">
          <Card padded>
            <h2 className="ac-heading">
              <UserRound /> Informasi Akun
            </h2>
            <div className={student ? "ac-between" : ""}>
              Surel<strong className="d-block">{a.email}</strong>
            </div>
            {student && (
              <>
                <hr />
                <div className="ac-between">
                  NISN 
                  <span className="ac-nisn">
                    {a.nisn ?? "-"} <LockKeyhole size={12} />
                  </span>
                </div>
              </>
            )}
          </Card>
          <Card padded>
            <h2 className="ac-heading">
              <ShieldCheck /> Peran Akun Ini
            </h2>
            <RoleTags roles={a.roles} detail />
            {student ? (
              <small>Otomatis dari registrasi</small>
            ) : (
              a.roles.includes("wali_kelas") && (
                <small>Diatur di Manajemen Wali Kelas</small>
              )
            )}
          </Card>
        </div>
        {!a.active && (
          <section className="ac-inactive">
            <div className="ac-between">
              <strong className="ac-tags">
                <TriangleAlert size={16} /> Informasi Nonaktif
              </strong>
              <small>
                <LockKeyhole size={12} /> Hanya terlihat oleh Admin
              </small>
            </div>
            <hr />
            <div className="ac-columns">
              <div>
                ALASAN<strong className="d-block">{reasonLabel(a.reason)}</strong>
              </div>
              <div>
                DINONAKTIFKAN SEJAK
                <strong className="d-block">{a.since ?? "-"}</strong>
              </div>
            </div>
          </section>
        )}
        {action && (
          <AccountDialogs
            key={action}
            account={a}
            action={action}
            onClose={() => setAction(null)}
            deactivate={() => setAction("status")}
          />
        )}
      </ListState>
    </div>
  );
}
