import { Calendar, Clock, Flag, QrCode, RefreshCw, ShieldAlert, TriangleAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { StateBox } from "@/components/ui/StateBox";
import { InfoStrip, PageHeader, ResultCard } from "../components/parts";
import { NextSlotCard, QrActive, QrPending, RecordedCard, SlotCard, SlotStrip } from "../components/QrViews";
import { useConfirmPage } from "../hooks/useConfirmPage";

export function ConfirmPage() {
  const page = useConfirmPage();
  const { view, slot, isWali } = page;

  return (
    <div className="ta-page ta-page--qr ta-page--footer">
      <PageHeader
        title="Konfirmasi Kehadiran Guru"
        subtitle={isWali ? "Tampilkan QR ke guru yang masuk kelas Anda" : "Tampilkan QR ke guru yang masuk kelas"}
        badge={isWali ? "Alternatif Wali Kelas" : undefined}
      />

      {view === "checking" && <div className="ta-qr-card"><StateBox kind="loading" /></div>}

      {slot && (view === "default" || view === "rate-limited") && (
        <>
          <SlotCard slot={slot} />
          <InfoStrip icon={<Clock size={16} />}>QR dan kode cadangan hanya berlaku 30 detik setelah dibuat.</InfoStrip>
          <div className="ta-footer">
            <Button type="button" onClick={() => void page.generate()}><QrCode size={16} /> Generate QR</Button>
          </div>
        </>
      )}

      {slot && view === "loading" && (
        <>
          <QrPending slot={slot} />
          <div className="ta-footer"><Button type="button" isLoading>Membuat QR…</Button></div>
        </>
      )}

      {slot && view === "active" && <QrActive slot={slot} qr={page.qr} sec={page.left} code={page.code} />}

      {slot && view === "expired" && (
        <>
          <SlotStrip slot={slot} />
          <ResultCard icon={<Clock size={24} />} tone="warning" title="QR dan kode sudah tidak berlaku" text="Generate ulang agar guru bisa memindai kembali.">
            {page.code && <del className="ta-backup-code ta-backup-code--old">{page.code}</del>}
          </ResultCard>
          <div className="ta-footer">
            <Button type="button" onClick={() => void page.generate()}><RefreshCw size={16} /> Generate Ulang</Button>
          </div>
        </>
      )}

      {slot && view === "recorded-hadir" && <RecordedCard slot={slot} status="Hadir" confirmed={page.confirmed} />}
      {slot && view === "recorded-pengganti" && <RecordedCard slot={slot} status="Guru Pengganti" confirmed={page.confirmed} />}
      {slot && view === "recorded-absent" && <RecordedCard slot={slot} status="Tidak Hadir" confirmed={page.confirmed} />}

      {view === "not-active" && (
        <>
          <ResultCard icon={<Calendar size={24} />} tone="muted" title="Tidak ada jam pelajaran yang sedang berlangsung" text="Tombol Generate QR muncul saat jam pelajaran dimulai." />
          {page.next && <NextSlotCard slot={page.next} />}
        </>
      )}

      {view === "activity" && (
        <ResultCard icon={<Flag size={24} />} tone="info" title="Sedang ada kegiatan sekolah" text="Jadwal saat ini bukan jam pelajaran, jadi kehadiran guru tidak perlu dikonfirmasi dengan QR." />
      )}

      {view === "forbidden" && (
        <>
          <ResultCard
            icon={<ShieldAlert size={24} />}
            tone="danger"
            title="Anda tidak berwenang membuat QR untuk kelas ini"
            text={isWali ? "QR hanya bisa dibuat untuk kelas yang menjadi tanggung jawab Anda." : "QR hanya bisa dibuat untuk kelas Anda sendiri."}
          />
          <div className="ta-footer"><Link to="/dashboard" className="btn btn-outline-secondary py-2 fw-medium">Kembali</Link></div>
        </>
      )}

      {view === "error" && (
        <>
          <ResultCard
            icon={<TriangleAlert size={24} />}
            tone="danger"
            title={slot ? "QR belum berhasil dibuat" : "Jadwal belum bisa dimuat"}
            text="Periksa sambungan internet Anda, lalu coba lagi."
          />
          <div className="ta-footer">
            <Button type="button" onClick={() => (slot ? void page.generate() : page.reload())}><RefreshCw size={16} /> Coba Lagi</Button>
          </div>
        </>
      )}
    </div>
  );
}
