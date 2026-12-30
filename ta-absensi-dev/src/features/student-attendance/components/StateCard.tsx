import type { ReactNode } from 'react';

type Props = { icon: ReactNode; title: string; text: string; children?: ReactNode };

export function StateCard({ icon, title, text, children }: Props) {
  return (
    <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
      <div className="card-body p-4 py-5 text-center">
        <div className="d-flex justify-content-center mb-3 text-secondary">{icon}</div>
        <h2 className="h6 fw-semibold mb-2">{title}</h2>
        <p className="small text-secondary mb-3">{text}</p>
        {children}
      </div>
    </div>
  );
}
