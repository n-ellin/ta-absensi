import {
  CalendarDays,
  GraduationCap,
  Info,
  QrCode,
  ScanLine,
} from "lucide-react";
import { Link } from "react-router-dom";
import { lessons, teaching } from "../data";
import type { DashboardState } from "../types";
import { Badge, Empty, More, Panel } from "./Widgets";

export function Schedule({
  state,
  kind,
}: {
  state: DashboardState;
  kind: "student" | "teacher" | "homeroom";
}) {
  const teacher = kind === "teacher";
  const title = teacher
    ? "Jadwal Mengajar Hari Ini"
    : kind === "homeroom"
      ? "Jadwal Kelas Hari Ini: " + state.className
      : "Jadwal Hari Ini";
  const rows = teacher ? teaching : lessons;
  return (
    <Panel
      title={title}
      state={state}
      id={teacher ? "teaching" : "schedule"}
      icon={CalendarDays}
      extra={
        kind === "student" && (
          <small className="db-end">{state.className}</small>
        )
      }
    >
      {!teacher && !state.className ? (
        <Empty icon={GraduationCap}>
          Anda belum tergabung di kelas mana pun
        </Empty>
      ) : state.empty || state.holiday ? (
        <Empty icon={CalendarDays}>
          {!teacher
            ? "Tidak ada jadwal pada hari ini"
            : state.holiday
              ? "Tidak ada jadwal mengajar pada hari ini"
              : "Belum ada jadwal mengajar untuk Anda"}
        </Empty>
      ) : (
        <>
          {rows.map((row) => (
            <div key={row.time} className="db-line db-lesson">
              <strong>{row.time}</strong>
              <div>
                {row.subject}
                <small>
                  {kind === "homeroom" && row.status === "Kegiatan"
                    ? "Seluruh kelas"
                    : row.detail}
                </small>
              </div>
              <Badge tone={row.tone}>{row.status}</Badge>
            </div>
          ))}
          {!teacher && (
            <More description="Menampilkan jadwal pelajaran mingguan dan perubahan jam mengajar kelas Anda.">
              Lihat Jadwal Lengkap
            </More>
          )}
        </>
      )}
    </Panel>
  );
}
export function QuickQR({ scan = false }: { scan?: boolean }) {
  const Icon = scan ? ScanLine : QrCode;
  return (
    <section className={"db-card db-qr db-blue" + (scan ? " db-scan" : "")}>
      <div className="db-qr-copy">
        <span>
          <Icon size={23} aria-hidden="true" />
        </span>
        <div>
          <h2>
            {scan ? "Scan QR Cepat" : "Jam ini perlu konfirmasi kehadiran guru"}
          </h2>
          <small>
            {scan
              ? "Pindai QR kelas pengganti di luar jadwal Anda"
              : lessons[0].subject +
                " · " +
                lessons[0].detail +
                " · " +
                lessons[0].time}
          </small>
        </div>
      </div>
      {scan && (
        <small className="db-desktop">
          <Info size={14} aria-hidden="true" /> Gunakan kamera ponsel untuk memindai QR di kelas.
        </small>
      )}
      <Link className="db-action" to={scan ? "/kehadiran" : "/generate-qr"}>
        <Icon size={16} aria-hidden="true" />
        {scan ? "Scan QR Cepat" : "Generate QR"}
      </Link>
    </section>
  );
}
