import { useId, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { ErrorText } from '@/components/ui/ErrorText';

type Props<T extends string> = {
  label: string;
  options: Array<{ value: T; label: string; icon: ReactNode }>;
  value?: T;
  onChange: (value: T) => void;
  error?: string;
};

export function ChoiceButtons<T extends string>({ label, options, value, onChange, error }: Props<T>) {
  const id = useId();
  return (
    <div className="ui-field">
      <span id={id} className="ui-field__label">{label}</span>
      <div className="row g-2" role="group" aria-labelledby={id}>
        {options.map((opt) => (
          <div className="col-6" key={opt.value}>
            <Button
              variant={value === opt.value ? 'primary' : 'outline'}
              type="button"
              className="flex-column h-100 py-3"
              aria-pressed={value === opt.value}
              onClick={() => onChange(opt.value)}
            >
              {opt.icon}
              {opt.label}
            </Button>
          </div>
        ))}
      </div>
      <ErrorText message={error} />
    </div>
  );
}
