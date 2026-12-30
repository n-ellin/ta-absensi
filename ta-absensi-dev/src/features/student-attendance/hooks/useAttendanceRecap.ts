import { useCallback, useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { StudentAttendanceListFilter, StudentAttendanceRecapResponse } from '../interface';
import { downloadBlob, fileNameFromDisposition, getErrorMessage } from '../utils';

export function useAttendanceRecap(initial: StudentAttendanceListFilter) {
  const [filter, setFilter] = useState<StudentAttendanceListFilter>(initial);
  const [data, setData] = useState<StudentAttendanceRecapResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast((s) => s.show);

  const load = useCallback(async (f: StudentAttendanceListFilter) => {
    setLoading(true);
    setError(null);
    try {
      const res = await StudentAttendanceService.recapAttendances(f);
      if (res.success && res.data) setData(res.data);
      else setError(res.message || 'Gagal memuat rekap absensi.');
    } catch (e) {
      setError(getErrorMessage(e, 'Gagal memuat rekap absensi.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(filter); }, [filter, load]);

  const exportExcel = async () => {
    setExporting(true);
    try {
      const res = await StudentAttendanceService.exportAttendances(filter);
      const name = fileNameFromDisposition(res.headers?.['content-disposition'], 'rekap-absensi.xlsx');
      downloadBlob(res.data, name);
      toast('Rekap berhasil diunduh.', 'success');
    } catch (e) {
      toast(getErrorMessage(e, 'Gagal mengekspor rekap absensi.'), 'danger');
    } finally {
      setExporting(false);
    }
  };

  return { filter, setFilter, data, loading, exporting, error, reload: () => load(filter), exportExcel };
}
