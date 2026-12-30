import type { ReactNode } from "react";
import { Building2, Lock, UserCheck, Users } from "lucide-react";
import type { Kelas } from "../data/store";
import { Card } from "./common";

const heading = { fontSize: "0.9375rem", color: "var(--color-brand-primary)" };

function CardHead({ icon, title, end }: { icon: ReactNode; title: string; end?: ReactNode }) {
  return (
    <div className="md-card-section-head">
      <div className="md-card-section-head__left">
        <span className="md-icon-box">{icon}</span>
        <span className="fw-bold" style={heading}>{title}</span>
      </div>
      {end}
    </div>
  );
}

/** Kartu "Informasi Kelas" dan "Wali Kelas". */
export function ClassInfoCards({ kelas, hint = true }: { kelas: Kelas; hint?: boolean }) {
  return (
    <div className="md-info-grid">
      <Card padded>
        <CardHead icon={<Building2 size={18} />} title="Informasi Kelas" />
        <div className="md-kv-row">
          <span className="md-kv-row__k">Tingkat</span>
          <span className="md-kv-row__v">{kelas.tingkat}</span>
        </div>
        <div className="md-kv-row">
          <span className="md-kv-row__k">Tahun Ajaran</span>
          <span className="md-kv-row__v">{kelas.tahun.replace("/", " / ")}</span>
        </div>
      </Card>
      <Card padded>
        <CardHead
          icon={<UserCheck size={18} />}
          title="Wali Kelas"
          end={<Lock size={15} className="text-secondary" />}
        />
        <div className="fw-bold mb-1" style={heading}>{kelas.waliKelas ?? "Belum Ditentukan"}</div>
        {hint && (
          <div className="text-secondary" style={{ fontSize: "0.8125rem" }}>
            Diatur di Manajemen Wali Kelas
          </div>
        )}
      </Card>
    </div>
  );
}

/** Kepala tabel daftar siswa satu kelas. */
export function RosterHead({ title, tahun }: { title: string; tahun: string }) {
  return (
    <div
      className="d-flex align-items-center justify-content-between gap-2 px-4 py-3"
      style={{ borderBottom: "1px solid var(--color-line)" }}
    >
      <div className="d-flex align-items-center gap-3">
        <span className="md-icon-box">
          <Users size={18} />
        </span>
        <span className="fw-bold" style={heading}>{title}</span>
      </div>
      <span className="fw-bold" style={{ ...heading, fontSize: "0.875rem" }}>{tahun}</span>
    </div>
  );
}
