import { useEffect, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { features, headings, rekapDomains } from "../content";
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

const RING = 2 * Math.PI * 54;

function QrCountdown() {
  const reduce = useReducedMotion();
  const [sec, setSec] = useState(30);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setSec((s) => (s <= 1 ? 30 : s - 1)), 1000);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <div className="lp-qr" aria-hidden="true">
      <div className="lp-qr-ring">
        <svg viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" className="lp-qr-track" />
          <circle
            cx="60"
            cy="60"
            r="54"
            className="lp-qr-progress"
            strokeDasharray={RING}
            strokeDashoffset={RING * (1 - sec / 30)}
            style={{
              transition: sec === 30 ? "none" : "stroke-dashoffset 1s linear",
            }}
          />
        </svg>
        <svg viewBox={`0 0 ${N} ${N}`} className="lp-qr-code">
          {Array.from({ length: N * N }, (_, i) => {
            const x = i % N;
            const y = Math.floor(i / N);
            return isOn(x, y) ? (
              <rect key={i} x={x} y={y} width="1" height="1" rx="0.15" />
            ) : null;
          })}
        </svg>
      </div>
      <div className="lp-qr-meta">
        <strong>00:{String(sec).padStart(2, "0")}</strong>
        <span>Kode cadangan tersedia</span>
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
