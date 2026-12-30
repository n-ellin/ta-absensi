import type { ReactNode } from 'react';

// Dropdown sudah membawa jarak bawah 16, jadi kolom lain diberi jarak yang sama dan kartunya tidak.
export function FilterCard({ children }: { children: ReactNode }) {
  return (
    <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
      <div className="card-body p-3 pb-0">
        <div className="row gx-3">{children}</div>
      </div>
    </div>
  );
}

export function FilterField({ label, htmlFor, children }: { label?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className={`col-12 col-md ui-field ${label ? 'mb-3' : ''}`}>
      {label && <label className="ui-field__label" htmlFor={htmlFor}>{label}</label>}
      {children}
    </div>
  );
}
