import type { ReactNode } from "react";
import { AlertCircle, CalendarX, CheckCircle2, Clock, UserX, XCircle } from "lucide-react";
import type { ScanState } from "../data/dummy";
import { Fact, InfoStrip, ResultCard, StatusBadge } from "./parts";

type Failure = { tone: "danger" | "info"; icon: ReactNode; title: string; text: string };

const FAILURES: Partial<Record<ScanState, Failure>> = {
  expired: { tone: "danger", icon: <Clock size={24} />, title: "QR/kode sudah tidak berlaku", text: "Minta digenerate ulang. QR dan kode hanya berlaku 30 detik." },
  invalid: { tone: "danger", icon: <XCircle size={24} />, title: "QR atau kode tidak dikenali", text: "Pastikan Anda memindai QR dari E-Absensi atau periksa huruf dan angka pada kode." },
  "already-recorded": { tone: "info", icon: <CheckCircle2 size={24} />, title: "Kehadiran sudah tercatat", text: "Kehadiran untuk jadwal ini sudah tercatat." },
  "rate-limited": { tone: "danger", icon: <AlertCircle size={24} />, title: "Terlalu banyak percobaan", text: "Tunggu sebentar sebelum memindai atau memasukkan kode lagi." },
  inactive: { tone: "danger", icon: <UserX size={24} />, title: "Akun Anda sedang nonaktif", text: "Anda tidak dapat mengonfirmasi kehadiran saat ini." },
  "window-closed": { tone: "danger", icon: <CalendarX size={24} />, title: "Jendela konfirmasi sudah ditutup", text: "Jendela konfirmasi untuk jam pelajaran ini sudah ditutup karena jam telah berakhir." },
  "already-absent": { tone: "danger", icon: <XCircle size={24} />, title: "Tercatat Tidak Hadir", text: "Jam pelajaran ini sudah berakhir dan tercatat Tidak Hadir. Hubungi Admin atau Waka Kurikulum jika perlu koreksi." },
};

export function ScanFailure({ state, message }: { state: ScanState; message: string }) {
  const failure = FAILURES[state] ?? { tone: "danger" as const, icon: <AlertCircle size={24} />, title: "Kehadiran belum tercatat", text: message };
  return <ResultCard {...failure} />;
}

export function ScanSuccess({ substitute, slot }: { substitute: boolean; slot: { subject: string; cls: string; time: string } }) {
  return (
    <>
      <ResultCard
        tone="success"
        icon={<CheckCircle2 size={24} />}
        title="Kehadiran Anda tercatat"
        text="Anda dikonfirmasi pada jam pelajaran ini. Mengalihkan ke form absensi siswa…"
      />
      <div className="ta-qr-card ta-facts">
        <Fact label="Mata pelajaran">{slot.subject}</Fact>
        <Fact label="Kelas">{slot.cls}</Fact>
        <Fact label="Waktu">{slot.time}</Fact>
        <Fact label="Status"><StatusBadge status={substitute ? "Guru Pengganti" : "Hadir"} /></Fact>
      </div>
      {substitute && <InfoStrip>Anda tercatat sebagai guru pengganti di kelas ini</InfoStrip>}
      <div>
        <div className="small text-secondary mb-1">Membuka absensi siswa…</div>
        <div className="ta-redirect-bar" aria-hidden="true"><span /></div>
      </div>
    </>
  );
}
