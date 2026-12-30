import type { ReactNode } from "react";
import type { ProfileRow } from "../hooks/useProfilePage";

export function ProfileDetails({ title, rows, children }: { title: string; rows: ProfileRow[]; children?: ReactNode }) {
  return (
    <section className="pf-section">
      <h2>{title}</h2>
      <dl>
        {rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      {children}
    </section>
  );
}
