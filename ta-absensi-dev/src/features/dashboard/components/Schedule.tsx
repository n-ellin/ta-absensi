import { CalendarDays, CalendarX, GraduationCap, Info, QrCode, ScanLine } from "lucide-react";
import { Link } from "react-router-dom";
import type { Lesson, Load } from "../types";
import { Empty, More, Panel, StatusBadge } from "./Widgets";

export function Schedule({
  load,
  title,
  className,
  empty,
  more = false,
  max,
}: {
  load: Load<Lesson[] | null>;
  title: string;
  className?: string;
  empty: string;
  more?: boolean;
  /** Hanya tampilkan sekian baris pertama. */
  max?: number;
}) {
  return (
    <Panel
      load={load}
      title={title}
      icon={CalendarDays}
      skeletonRows={4}
      extra={className && <small className="db-end">{className}</small>}
    >
      {(rows) =>
        !rows ? (
          <Empty icon={GraduationCap}>Anda belum tergabung di kelas manapun</Empty>
        ) : !rows.length ? (
          <Empty icon={CalendarX}>{empty}</Empty>
        ) : (
          <>
            {rows.slice(0, max).map((row) => (
              <div key={row.id} className="db-line db-lesson">
                <strong>{row.time}</strong>
                <div>
                  {row.subject}
                  <small>{row.detail}</small>
                </div>
                <StatusBadge status={row.status} tone={row.tone} />
              </div>
            ))}
            {more && <More to="/jadwal-kelas">Lihat Jadwal Lengkap</More>}
          </>
        )
      }
    </Panel>
  );
}

const CameraNote = () => (
  <small className="db-camera db-desktop">
    <Info size={13} aria-hidden="true" /> Gunakan kamera ponsel untuk memindai QR di kelas.
  </small>
);

export function ScanCard() {
  return (
    <section className="db-card db-qr db-scan db-blue">
      <div className="db-qr-copy">
        <span><ScanLine size={24} aria-hidden="true" /></span>
        <div>
          <h2>Scan QR Cepat</h2>
          <small>Pindai QR kelas pengganti di luar jadwal Anda</small>
        </div>
      </div>
      <CameraNote />
      <Link className="db-action" to="/kehadiran">
        <ScanLine size={16} aria-hidden="true" /> Scan QR Cepat
      </Link>
    </section>
  );
}

export function GenerateCard({ load }: { load: Load<string[] | null> }) {
  if (load.error)
    return <Panel load={load} title="Konfirmasi Kehadiran Guru" icon={QrCode} tone="blue">{() => null}</Panel>;
  // Belum dimuat atau tidak ada jam berjalan: kartu tidak ditampilkan supaya halaman tidak bergeser dua kali.
  if (!load.data) return null;
  return (
    <section className="db-card db-qr db-blue">
      <div className="db-qr-copy">
        <span><QrCode size={24} aria-hidden="true" /></span>
        <div>
          <h2>Jam ini perlu konfirmasi kehadiran guru</h2>
          <p>{load.data.join(" · ")}</p>
          <CameraNote />
        </div>
      </div>
      <Link className="db-action" to="/generate-qr">
        <QrCode size={16} aria-hidden="true" /> Generate QR
      </Link>
    </section>
  );
}
