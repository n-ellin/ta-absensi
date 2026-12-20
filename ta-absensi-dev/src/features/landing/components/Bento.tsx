import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import { Check, Clock, Copy, RotateCcw } from "lucide-react";
import { features, headings, rekapDomains } from "../content";
import { useCountdown } from "../hooks/useCountdown";
import { getShot } from "../screens";
import { Screen, SectionHeading, useTicker } from "./shared";

/* ---------- Visual per tile ---------- */

const N = 13;
const modules = [
  "1101011",
  "1011100",
  "0110011",
  "1110101",
  "0011101",
  "1100110",
  "1011010",
];
function isOn(x: number, y: number) {
  const corners = [
    [0, 0],
    [N - 4, 0],
    [0, N - 4],
  ];
  for (const [cx, cy] of corners) {
    const dx = x - cx;
    const dy = y - cy;
    if (dx >= 0 && dx < 4 && dy >= 0 && dy < 4) {
      return dx === 0 || dx === 3 || dy === 0 || dy === 3;
    }
  }
  return modules[y % 7][x % 7] === "1";
}

const BACKUP_CODE = "482 193";
const QR_DURATION_MS = 30_000;

type QrCountdownProps = {
  expiresAt?: number;
  onExpire?: () => void;
  backupCode?: string;
};

function QrCountdown({
  expiresAt,
  onExpire,
  backupCode = BACKUP_CODE,
}: QrCountdownProps) {
  const [deadline, setDeadline] = useState(
    () => expiresAt ?? Date.now() + QR_DURATION_MS,
  );
  const [code, setCode] = useState(backupCode);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { seconds, expired, remainingMs } = useCountdown(deadline, onExpire);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const field = document.createElement("textarea");
      field.value = code;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  const renew = () => {
    setCode(String(Math.floor(100000 + Math.random() * 900000)));
    setDeadline(Date.now() + QR_DURATION_MS);
  };

  const clock = `00:${String(seconds).padStart(2, "0")}`;
  const progress = Math.max(
    0,
    Math.min(100, (remainingMs / QR_DURATION_MS) * 100),
  );

  return (
    <div className="lp-qr" data-expired={expired}>
      <div className="lp-qr-info">
        <div
          className={`lp-qr-timer${seconds <= 10 ? " lp-qr-timer--urgent" : ""}`}
          role="timer"
          aria-label={`Sisa waktu ${clock}`}
        >
          <Clock size={15} aria-hidden="true" />
          <span>{clock}</span>
        </div>
        <p className="lp-qr-status" aria-live="polite">
          {expired ? "QR kedaluwarsa" : "Pindai QR atau gunakan kode cadangan"}
        </p>
        <div className="lp-qr-code-row">
          <code className="lp-qr-code-text">{code}</code>
          <button
            type="button"
            className="lp-qr-action"
            onClick={copyCode}
            aria-label="Salin kode cadangan"
          >
            {copied ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
            {copied ? "Tersalin" : "Salin"}
          </button>
        </div>
        {expired && (
          <button
            type="button"
            className="lp-qr-action lp-qr-action--solid"
            onClick={renew}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Buat QR baru
          </button>
        )}
      </div>
      <div className="lp-qr-box">
        <div className="lp-qr-track" aria-hidden="true">
          <span style={{ height: `${progress}%` }} />
        </div>
        <svg
          viewBox={`0 0 ${N} ${N}`}
          className="lp-qr-svg"
          role="img"
          aria-label="Kode QR contoh untuk validasi kehadiran"
        >
          {Array.from({ length: N * N }, (_, i) => {
            const x = i % N;
            const y = Math.floor(i / N);
            return isOn(x, y) ? (
              <rect key={i} x={x} y={y} width="1" height="1" rx="0.15" />
            ) : null;
          })}
        </svg>
        {expired && <span className="lp-qr-overlay">QR kedaluwarsa</span>}
      </div>
    </div>
  );
}

const levels = [3, 5, 9] as const;

function AlphaVisual() {
  const active = useTicker(levels.length, 1600);
  return (
    <div className="lp-alpha" aria-hidden="true">
      <div className="lp-alpha-row">
        {levels.map((n, i) => (
          <motion.div
            key={n}
            className="lp-alpha-pill"
            data-level={n}
            data-active={active === i}
            animate={{ scale: active === i ? 1.08 : 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
          >
            <b>{n}</b>
            <span>hari</span>
          </motion.div>
        ))}
      </div>
      <p>Notifikasi ke Wali Kelas</p>
    </div>
  );
}

const demoStudents = ["Siswa 01", "Siswa 02", "Siswa 03", "Siswa 04"];

function ChecklistDemo() {
  const step = useTicker(demoStudents.length + 2, 900);
  return (
    <ul className="lp-check" aria-hidden="true">
      {demoStudents.map((name, i) => {
        const done = step > i;
        return (
          <li key={name} data-done={done}>
            <span>{name}</span>
            <motion.b
              animate={{ scale: done ? 1 : 0.92, opacity: done ? 1 : 0.5 }}
              transition={{ duration: 0.25 }}
            >
              {done ? "Hadir" : "—"}
            </motion.b>
          </li>
        );
      })}
    </ul>
  );
}

function AbsenVisual() {
  const empty = getShot("absensi-kosong");
  const filled = getShot("absensi-terisi");
  const tick = useTicker(2, 2600);

  if (!empty || !filled) return <ChecklistDemo />;
  return (
    <div className="lp-xfade">
      <img
        src={empty}
        alt="Ceklis absensi sebelum diisi"
        loading="lazy"
        decoding="async"
      />
      <motion.img
        src={filled}
        alt="Ceklis absensi setelah Pilih Semua Hadir"
        loading="lazy"
        decoding="async"
        animate={{ opacity: tick === 1 ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      />
    </div>
  );
}

function ShotWithChip({
  name,
  alt,
  chip,
}: {
  name: string;
  alt: string;
  chip: string;
}) {
  return (
    <div className="lp-shot">
      <Screen name={name} alt={alt} />
      <span className="lp-chip">{chip}</span>
    </div>
  );
}

function RekapVisual() {
  const active = useTicker(rekapDomains.length, 1800);
  return (
    <div className="lp-rekap">
      <div className="lp-rekap-tabs" aria-hidden="true">
        {rekapDomains.map((d, i) => (
          <span key={d} data-active={active === i}>
            {d}
          </span>
        ))}
      </div>
      <div className="lp-shot">
        <Screen name="rekap" alt="Halaman rekap terpadu E-Absensi" />
      </div>
    </div>
  );
}

const visuals: Record<(typeof features)[number]["id"], ReactNode> = {
  qr: <QrCountdown />,
  alpha: <AlphaVisual />,
  absen: <AbsenVisual />,
  jurnal: (
    <ShotWithChip
      name="jurnal"
      alt="Halaman jurnal mengajar"
      chip="Batas 23:59"
    />
  ),
  jadwal: (
    <ShotWithChip
      name="jadwal"
      alt="Halaman jadwal pelajaran"
      chip="Import .xlsx"
    />
  ),
  rekap: <RekapVisual />,
};

/* ---------- Tile + section ---------- */

function Tile({
  item,
  index,
}: {
  item: (typeof features)[number];
  index: number;
}) {
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      className={`lp-tile lp-tile--s${item.size} lp-tile--${item.id}`}
      onPointerMove={onMove}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.55,
        delay: (index % 3) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="lp-tile-text">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
      <div className="lp-tile-visual">{visuals[item.id]}</div>
    </motion.article>
  );
}

export function Bento() {
  return (
    <section id="fitur" className="lp-wrap lp-section">
      <SectionHeading {...headings.features} />
      <div className="lp-bento">
        {features.map((item, i) => (
          <Tile key={item.id} item={item} index={i} />
        ))}
      </div>
    </section>
  );
}
