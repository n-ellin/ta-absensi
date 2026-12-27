import { useCallback } from 'react';
import { useData } from '@/features/reporting/shared';
import type { DurationValues } from '../schemas/durationSchema';
import { fetchLessonPeriods } from '../services/dispensationService';
import type { LessonPeriod } from '../interface/dispensation';

export function useLessonPeriods(date: string, enabled: boolean) {
  const load = useCallback((signal: AbortSignal) => fetchLessonPeriods(date, signal), [date]);
  return useData(load, enabled && !!date);
}

/** Menulis tanggal dan jam pengajuan ke FormData; tanpa jam berarti sehari penuh. */
export function appendDuration(fd: FormData, duration: DurationValues, periods: LessonPeriod[] = []) {
  fd.append('date', duration.date);
  if (duration.endDate !== duration.date) fd.append('end_date', duration.endDate);
  else if (duration.span === 'jam') {
    const start = periods.find((p) => p.value === duration.from);
    const end = periods.find((p) => p.value === duration.to);
    // Tanpa jam, server mencatatnya sehari penuh. Lebih baik gagal daripada salah catat.
    if (!start || !end) throw new Error('Jam pelajaran belum dimuat');
    fd.append('start_time', start.start);
    fd.append('end_time', end.end);
  }
}
