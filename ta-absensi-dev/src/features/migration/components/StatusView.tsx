import { AlertTriangle, ArrowLeftRight, Calendar, Check, GraduationCap, History } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { PRD_REVISI } from "@/core/prdRevisi";
import { PROMOTION_POINTS, SEMESTER_TEXT } from "../data/migration";
import type { Status } from "../hooks/useMigration";
import { longDate, TYPE_LABEL } from "../utils";

export function StatusView({ status, onStart }: { status: Status; onStart: () => void }) {
  const { preview, dates, last } = status;
  const { name, semester } = preview.from_academic_year;
  const lastAt = last?.executed_at ?? preview.last_migration_at;
  return (
    <>
      <div className="mg-card">
        <div className="mg-card__head">
          <span className="mg-icon-box">
            <Calendar size={18} />
          </span>
          <span>Status tahun ajaran saat ini</span>
        </div>

        <div className="mg-status-grid">
          <div>
            <div className="mg-status-item__label">Tahun ajaran</div>
            <div className="mg-status-item__val">{name}</div>
          </div>
          <div>
            <div className="mg-status-item__label">Semester aktif</div>
            <span className={`mg-pill mg-pill--s${semester}`}>Semester {semester}</span>
          </div>
          <div>
            <div className="mg-status-item__label">Tanggal mulai</div>
            <div className="mg-status-item__val">{dates?.start ? longDate(dates.start) : "—"}</div>
          </div>
          {PRD_REVISI && (
            <div>
              <div className="mg-status-item__label">Awal Semester 2</div>
              <div className="mg-status-item__val">{dates?.semester2 ? longDate(dates.semester2) : "—"}</div>
            </div>
          )}
          <div>
            <div className="mg-status-item__label">Tanggal berakhir</div>
            <div className="mg-status-item__val">{dates?.end ? longDate(dates.end) : "—"}</div>
          </div>
        </div>

        <div className="mg-card__foot">
          <History size={16} className="flex-shrink-0" />
          <span>
            {lastAt
              ? `Migrasi terakhir: ${longDate(lastAt)}${last ? ` — ${TYPE_LABEL[last.type]}` : ""}`
              : "Belum pernah menjalankan migrasi"}
          </span>
          <Link to="/migrasi-tahun-ajaran/riwayat" className="ms-auto">
            Lihat Riwayat Migrasi
          </Link>
        </div>
      </div>

      <div className="mg-hero">
        <div className="mg-hero__tag">
          <span className="mg-hero__tag-icon">
            {semester === 1 ? <ArrowLeftRight size={18} /> : <GraduationCap size={18} />}
          </span>
          <span>Aksi migrasi</span>
        </div>

        {semester === 1 ? (
          <>
            <h2 className="mg-hero__title">Transisi Semester</h2>
            <p className="mg-hero__desc">{SEMESTER_TEXT}</p>
            <p className="mg-hero__desc">
              Anda akan melihat ringkasan dampak terlebih dahulu sebelum migrasi dijalankan.
            </p>
            <Button variant="custom" type="button" className="mg-btn mg-btn--light" onClick={onStart}>
              <ArrowLeftRight size={18} /> Pindahkan ke Semester 2
            </Button>
          </>
        ) : (
          <>
            <h2 className="mg-hero__title">Kenaikan Kelas &amp; Tahun Ajaran Baru</h2>
            <div className="mg-hero__warn">
              <AlertTriangle size={18} className="flex-shrink-0" />
              <span>
                Aksi ini memengaruhi seluruh siswa aktif sekolah dan sulit dibatalkan. Hanya dijalankan 2 kali
                setahun.
              </span>
            </div>
            <ul className="mg-hero__list">
              {PROMOTION_POINTS.map((point) => (
                <li key={point}>
                  <Check size={16} className="flex-shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <Button variant="custom" type="button" className="mg-btn mg-btn--danger" onClick={onStart}>
              <AlertTriangle size={18} /> Jalankan Kenaikan Kelas &amp; Buka Tahun Ajaran Baru
            </Button>
          </>
        )}
      </div>
    </>
  );
}
