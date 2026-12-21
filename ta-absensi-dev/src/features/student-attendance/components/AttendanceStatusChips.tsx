import { Button } from "@/components/ui/Button";
import { Alert } from '@/components/ui/Alert';
import type { AttendanceStatus } from '../interface';
import { ATTENDANCE_STATUS_OPTIONS } from '../utils';

type Props = {
  value: AttendanceStatus | '' | null;
  onChange: (status: AttendanceStatus) => void;
  disabled?: boolean;
  compact?: boolean;
};

export function AttendanceStatusChips({ value, onChange, disabled, compact }: Props) {
  return (
    <div className={`d-flex flex-wrap gap-2 ${compact ? '' : 'py-1'}`} role="radiogroup" aria-label="Status kehadiran">
      {ATTENDANCE_STATUS_OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <Button variant="custom"
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            className={`btn btn-sm ${active ? 'btn-dark' : 'btn-outline-secondary'} ${compact ? '' : 'px-3'}`}
            style={{ minWidth: 44, minHeight: 44 }}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </Button>
        );
      })}
    </div>
  );
}

export function AttendanceInlineAlert({ variant, message }: { variant: 'danger' | 'warning' | 'success'; message: string }) {
  return <Alert variant={variant}>{message}</Alert>;
}
