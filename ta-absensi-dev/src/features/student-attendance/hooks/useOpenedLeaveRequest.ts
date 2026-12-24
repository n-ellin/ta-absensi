import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/Toast';
import type { LeaveRequestResponse } from '../interface';
import { StudentAttendanceService } from '../services/studentAttendanceService';

/** Pengajuan yang dibuka dari notifikasi, walau tidak ada di halaman riwayat yang tampil. */
export function useOpenedLeaveRequest() {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const toast = useToast((s) => s.show);
  const [opened, setOpened] = useState<LeaveRequestResponse>();

  const target: { id: number; date: string } | undefined = state?.pengajuan;
  useEffect(() => {
    if (!target) return;
    let active = true;
    StudentAttendanceService.listLeaveRequests({ date: target.date, limit: 100 })
      .then(({ data }) => {
        if (!active) return;
        const item = data?.items.find((row) => row.id === target.id);
        setOpened(item);
        if (!item) toast('Pengajuan pada notifikasi ini sudah tidak ada', 'warning');
      })
      .catch(() => {
        if (active) toast('Pengajuan belum bisa dibuka. Lihat di riwayat pengajuan.', 'danger');
      })
      .finally(() => {
        // Dihapus dari riwayat supaya tidak terbuka lagi saat halaman dimuat ulang.
        if (active) void navigate(pathname, { replace: true, state: null });
      });
    return () => { active = false; };
  }, [target, pathname, navigate, toast]);

  return { opened, close: () => setOpened(undefined) };
}
