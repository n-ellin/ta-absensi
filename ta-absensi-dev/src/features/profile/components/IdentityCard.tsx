import logo from "@/assets/e-absensi-logo.svg";
import { getUserInitials } from "@/core/config/navigation";
import { ROLE_LABEL, type Role } from "@/core/session";

/** Kartu identitas sekolah: tegak di laptop, mendatar di HP. */
export function IdentityCard({ name, avatarUrl, roles }: { name: string; avatarUrl?: string | null; roles: Role[] }) {
  return (
    <section className="pf-id" aria-label="Identitas">
      <span className="pf-id__slot" aria-hidden="true" />
      <div className="pf-id__school"><span className="app-sidebar__logo-box"><img src={logo} alt="" /></span> E-Absensi SMK</div>
      <div className="pf-id__photo">
        {avatarUrl
          ? <img src={avatarUrl} alt={`Foto ${name}`} referrerPolicy="no-referrer" />
          : <span aria-hidden="true">{getUserInitials(name)}</span>}
      </div>
      <div className="pf-id__text">
        <h2>{name}</h2>
        <ul>{roles.map((role) => <li key={role}>{ROLE_LABEL[role]}</li>)}</ul>
      </div>
    </section>
  );
}
