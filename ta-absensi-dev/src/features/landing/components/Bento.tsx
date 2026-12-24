import { useState, type PointerEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  features,
  headings,
  importSample,
  journalSample,
  rekapSamples,
} from "../content";
import { useCountdown } from "../hooks/useCountdown";
import { getShot } from "../screens";
import { SectionHeading, useTicker } from "./shared";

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
  const code = backupCode;
  const { seconds, expired, remainingMs } = useCountdown(deadline, () => {
    onExpire?.();
    if (expiresAt === undefined) {
      setDeadline(Date.now() + QR_DURATION_MS);
    }
  });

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
        </div>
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

function JurnalVisual() {
  const { lesson, meta, status, material, trail } = journalSample;
  return (
    <div className="lp-sample">
      <div className="lp-sample-head">
        <div>
          <b>{lesson}</b>
          <span>{meta}</span>
        </div>
        <span className="lp-status" data-tone="ok">
          {status}
        </span>
      </div>
      <p className="lp-jurnal-material">
        <span>Materi</span>
        {material}
      </p>
      <ol className="lp-trail" aria-label="Contoh riwayat perubahan jurnal">
        {trail.map((item) => (
          <li key={item.time}>
            <time>{item.time}</time>
            <span>{item.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function JadwalVisual() {
  return (
    <ul className="lp-sample lp-import" aria-label="Contoh hasil cek file jadwal">
      {importSample.map((row) => (
        <li key={row.slot + row.detail}>
          <div>
            <b>{row.slot}</b>
            <span>{row.detail}</span>
          </div>
          <span className="lp-status" data-tone={row.tone}>
            {row.status}
          </span>
        </li>
      ))}
    </ul>
  );
}

function RekapVisual() {
  const [active, setActive] = useState(0);
  const { label, heads, rows } = rekapSamples[active];
  return (
    <div className="lp-rekap">
      <div className="lp-rekap-tabs" role="group" aria-label="Pilih domain rekap">
        {rekapSamples.map((sample, i) => (
          <Button
            variant="custom"
            key={sample.label}
            type="button"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            {sample.label}
          </Button>
        ))}
      </div>
      <div className="lp-sample">
        <table className="lp-rekap-table">
          <caption>Contoh rekap {label.toLowerCase()}</caption>
          <thead>
            <tr>
              {heads.map((head) => (
                <th key={head} scope="col">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={heads[i]}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const visuals: Record<(typeof features)[number]["id"], ReactNode> = {
  qr: <QrCountdown />,
  alpha: <AlphaVisual />,
  absen: <AbsenVisual />,
  jurnal: <JurnalVisual />,
  jadwal: <JadwalVisual />,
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
  const className = `lp-tile lp-tile--s${item.size} lp-tile--${item.id}`;
  const content = (
    <>
      <div className="lp-tile-text">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
      <div className="lp-tile-visual">{visuals[item.id]}</div>
    </>
  );

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      className={className}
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
      {content}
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
