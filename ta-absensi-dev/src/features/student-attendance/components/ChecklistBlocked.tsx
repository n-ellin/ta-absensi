import type { ReactNode } from 'react';
import { CalendarClock, CalendarX, Hourglass, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StateCard } from './StateCard';

type Props = { code: string; mode: 'guru' | 'fallback'; message: string };

export function ChecklistBlocked({ code, mode, message }: Props) {
  const list = { to: '/absensi-kelas', label: mode === 'fallback' ? 'Kembali ke Absensi Kelas' : 'Buka Absensi Kelas' };
  let view: { icon: ReactNode; title: string; text: string; link: { to: string; label: string } };
  if (code === 'SCHEDULE_TYPE_NOT_SUPPORTED') {
    view = { icon: <CalendarX size={36} />, title: 'Absensi kegiatan sekolah dikelola lewat fitur lain', text: message, link: { to: '/kegiatan-sekolah', label: 'Buka Kegiatan Sekolah' } };
  } else if (code === 'FALLBACK_WINDOW_EXPIRED') {
    view = { icon: <Hourglass size={36} />, title: 'Batas waktu fallback berakhir', text: 'Batas waktu pengisian fallback (7 hari) telah berakhir, gunakan fitur Ubah Absensi.', link: list };
  } else if (mode === 'fallback') {
    // Kode yang sama dipakai untuk "jam belum selesai" dan "guru sudah hadir"; pesan server yang membedakan.
    view = { icon: <CalendarClock size={36} />, title: 'Form fallback belum dapat diakses', text: message, link: list };
  } else {
    view = { icon: <Lock size={36} />, title: 'Form absensi belum dapat diakses', text: 'Konfirmasi kehadiran Anda terlebih dahulu lewat scan QR.', link: { to: '/kehadiran', label: 'Scan QR' } };
  }
  return (
    <StateCard icon={view.icon} title={view.title} text={view.text}>
      <Link to={view.link.to} className="btn btn-dark">{view.link.label}</Link>
    </StateCard>
  );
}
