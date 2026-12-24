import type { ReactNode } from 'react';

type Props = { icon: ReactNode; title: string; aside?: ReactNode; children: ReactNode };

export function SectionCard({ icon, title, aside, children }: Props) {
  return (
    <section className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
      <div className="d-flex align-items-center gap-2 p-3 border-bottom">
        {icon}
        <h2 className="h6 fw-semibold mb-0 me-auto">{title}</h2>
        {aside}
      </div>
      <div className="card-body p-3">{children}</div>
    </section>
  );
}
