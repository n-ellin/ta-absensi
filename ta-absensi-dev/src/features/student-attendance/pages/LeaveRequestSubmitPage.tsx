import type { ReactNode } from 'react';
import { CalendarOff, CheckCircle2, ClipboardList, Clock, HeartPulse, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StateBox } from '@/components/ui/StateBox';
import { TextareaField } from '@/components/ui/TextareaField';
import { ChoiceButtons } from '../components/ChoiceButtons';
import { StateCard } from '../components/StateCard';
import { useLeaveRequestSubmit } from '../hooks/useLeaveRequestSubmit';
import { EVIDENCE_ACCEPT } from '../schemas/evidenceSchema';

const TYPES = [
  { value: 'izin' as const, label: 'Izin Tidak Masuk', icon: <ClipboardList size={20} /> },
  { value: 'sakit' as const, label: 'Izin Sakit', icon: <HeartPulse size={20} /> },
];

const STATUS_LINK = { to: '/leave-requests/status', label: 'Lihat Status Pengajuan' };
const BLOCKED: Record<'review' | 'approved' | 'closed' | 'holiday', { icon: ReactNode; title: string; text: string; link: { to: string; label: string } }> = {
  review: { icon: <Clock size={36} />, title: 'Pengajuan sedang ditinjau', text: 'Anda sudah memiliki pengajuan yang sedang ditinjau untuk hari ini.', link: STATUS_LINK },
  approved: { icon: <CheckCircle2 size={36} />, title: 'Pengajuan sudah disetujui', text: 'Pengajuan izin/sakit Anda untuk hari ini sudah disetujui.', link: STATUS_LINK },
  closed: { icon: <Lock size={36} />, title: 'Pengajuan ditutup', text: 'Pengajuan untuk hari ini sudah ditutup (batas pukul 09.00).', link: STATUS_LINK },
  holiday: { icon: <CalendarOff size={36} />, title: 'Tidak ada jadwal aktif hari ini', text: 'Tidak ada jadwal pelajaran atau kegiatan sekolah aktif pada tanggal hari ini (hari libur).', link: { to: '/riwayat-absensi', label: 'Kembali ke Riwayat Absensi' } },
};

export default function LeaveRequestSubmitPage() {
  const form = useLeaveRequestSubmit();
  const blocked = form.state === 'open' || form.state === 'loading' ? null : BLOCKED[form.state];

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Ajukan Izin / Sakit</h1>
          <p className="page-header__subtitle">Isi pengajuan sebelum pukul 09.00 hari ini</p>
        </div>
      </div>

      {form.state === 'loading' && <StateBox kind="loading" />}

      {blocked && (
        <StateCard icon={blocked.icon} title={blocked.title} text={blocked.text}>
          <Link to={blocked.link.to} className="btn btn-dark">{blocked.link.label}</Link>
        </StateCard>
      )}

      {form.state === 'open' && (
        <>
          {form.rejected && (
            <Alert variant="warning">
              Pengajuan sebelumnya ditolak. Anda dapat mengajukan ulang dengan bukti yang lebih jelas sebelum pukul 09.00.
            </Alert>
          )}
          <Alert variant="success" icon={<Clock size={18} />}>
            Sisa waktu pengajuan hari ini: <strong>{form.timeLeft}</strong>. Batas pengajuan pukul 09.00.
          </Alert>
          <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
            <form onSubmit={(e) => void form.submit(e)} className="card-body p-3 p-md-4 d-grid gap-3" noValidate>
              {form.failure && <Alert variant="danger">{form.failure}</Alert>}
              <ChoiceButtons label="Jenis pengajuan" options={TYPES} value={form.type} onChange={form.setType} error={form.errors.type?.message} />
              <TextareaField label="Keterangan" required containerClassName="" rows={3} placeholder="Contoh: Demam sejak semalam" error={form.errors.reason?.message} {...form.reasonField} />
              <Input
                label="Bukti"
                required
                containerClassName=""
                type="file"
                accept={EVIDENCE_ACCEPT}
                helperText="JPG, PNG, WEBP, atau PDF, maksimal 5 MB"
                error={form.errors.evidence?.message}
                onChange={(e) => form.setEvidence(e.target.files?.[0])}
              />
              <div className="d-flex gap-2 justify-content-end">
                <Link to="/riwayat-absensi" className="btn btn-outline-secondary">Batal</Link>
                <Button variant="custom" type="submit" className="btn btn-dark" disabled={form.submitting}>
                  {form.submitting ? 'Mengirim...' : 'Ajukan'}
                </Button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
