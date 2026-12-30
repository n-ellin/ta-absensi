import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { Fact, InfoStrip, StatusBadge } from "./parts";

export type Slot = { subject: string; teacher: string; cls: string; time: string; period: string };

export function SlotCard({ slot }: { slot: Slot }) {
  return (
    <div className="ta-qr-card">
      <div className="d-flex align-items-center gap-2 mb-2">
        <span className="ta-slot-icon"><Clock size={16} /></span>
        <span className="fw-semibold small flex-grow-1">Jam pelajaran berjalan</span>
        <span className="badge rounded-pill text-bg-dark px-3 py-2 fw-medium">Berlangsung</span>
      </div>
      <h2 className="ta-title mb-2">{slot.subject}</h2>
      <div className="ta-facts">
        <Fact label="Guru terjadwal">{slot.teacher}</Fact>
        <Fact label="Kelas">{slot.cls}</Fact>
        <Fact label="Waktu">{slot.time}</Fact>
        <Fact label="Jam ke-">{slot.period}</Fact>
      </div>
    </div>
  );
}

export function SlotStrip({ slot }: { slot: Slot }) {
  return (
    <div className="ta-qr-card ta-slot-strip">
      <Clock size={16} className="text-secondary flex-shrink-0" />
      <span>{slot.subject} · {slot.cls} · {slot.time}</span>
    </div>
  );
}

function CountdownRing({ sec }: { sec: number }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const color = sec <= 5 ? "var(--color-danger-strong)" : sec <= 10 ? "var(--color-amber-outline-border)" : "var(--color-success-strong)";
  return (
    <div className="ta-countdown-ring" aria-hidden="true">
      <svg width="52" height="52" viewBox="0 0 52 52" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="26" cy="26" r={r} fill="none" stroke="var(--color-neutral-bg)" strokeWidth="4" />
        <circle cx="26" cy="26" r={r} fill="none" stroke={color} strokeWidth="4" strokeDasharray={circ} strokeDashoffset={circ * (1 - Math.min(1, sec / 30))} strokeLinecap="round" />
      </svg>
      <span className="ta-countdown-ring__num" style={{ color }}>{sec}</span>
    </div>
  );
}

export function QrActive({ slot, qr, sec, code }: { slot: Slot; qr: { path: string; width: number }; sec: number; code: string }) {
  return (
    <div className="ta-qr-grid">
      <SlotStrip slot={slot} />
      <div className="ta-qr-card ta-qr-grid__qr">
        <svg viewBox={`0 0 ${qr.width} ${qr.width}`} role="img" aria-label="QR Kehadiran Guru" shapeRendering="crispEdges"><path d={qr.path} /></svg>
      </div>
      <div className="ta-qr-card d-flex align-items-center gap-3">
        <CountdownRing sec={sec} />
        <div>
          <div className="fw-bold small" role="status">{sec > 5 ? "QR dan kode masih berlaku" : "Segera kedaluwarsa"}</div>
          <div className="text-secondary small">Sisa {sec} detik. Minta guru memindai sekarang.</div>
        </div>
      </div>
      <div className="ta-qr-card text-center">
        <div className="ta-fact__label">Kode cadangan</div>
        <div className="ta-backup-code">{code}</div>
      </div>
    </div>
  );
}

export function QrPending({ slot }: { slot: Slot }) {
  return (
    <div className="ta-qr-grid">
      <SlotStrip slot={slot} />
      <div className="ta-qr-card ta-qr-grid__qr text-secondary small" role="status">
        <Loader2 size={36} className="spinner-border border-0 mb-3" />
        Membuat QR dan kode cadangan…
      </div>
    </div>
  );
}

export function RecordedCard({ slot, status, confirmed }: { slot: Slot; status: "Hadir" | "Guru Pengganti" | "Tidak Hadir"; confirmed: string }) {
  const absent = status === "Tidak Hadir";
  return (
    <>
      <div className="ta-qr-card">
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className={`ta-slot-icon ta-result-icon--${absent ? "danger" : "success"}`}>{absent ? <XCircle size={18} /> : <CheckCircle2 size={18} />}</span>
          <span className="fw-semibold small">Kehadiran guru untuk jadwal ini sudah tercatat</span>
        </div>
        <h2 className="ta-title mb-3">{slot.subject}</h2>
        <StatusBadge status={status} />
        <div className="ta-facts mt-3">
          <Fact label="Guru terjadwal">{slot.teacher}</Fact>
          {status === "Guru Pengganti" && <Fact label="Diisi oleh">{confirmed}</Fact>}
        </div>
      </div>
      <InfoStrip>
        {absent
          ? "Jam pelajaran berakhir tanpa konfirmasi. QR untuk jadwal ini tidak bisa dipakai lagi."
          : "Generate QR disembunyikan karena jadwal ini sudah tercatat."}
      </InfoStrip>
    </>
  );
}

export function NextSlotCard({ slot }: { slot: Slot }) {
  return (
    <div className="ta-qr-card">
      <Fact label="Jadwal berikutnya">{slot.subject} · {slot.cls}</Fact>
      <div className="ta-fact__label">{slot.time}</div>
    </div>
  );
}
