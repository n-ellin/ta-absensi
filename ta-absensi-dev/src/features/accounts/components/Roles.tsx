import { useEffect } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { Tooltip } from "@/components/ui/Tooltip";
import { LockKeyhole } from "lucide-react";
import type { Role } from "@/core/dummy/session";
import { labels, toggle } from "../roles";
import { isAssignable, useRoles } from "../hooks/useRoles";

export function RoleTags({
  roles,
  detail = false,
}: {
  roles: Role[];
  detail?: boolean;
}) {
  return (
    <div className="ac-tags">
      {roles.map((role) => (
        <span className={"md-tag-pill ac-" + role} key={role}>
          {detail && !isAssignable(role) && <LockKeyhole size={12} />}
          {labels[role] ?? role}
        </span>
      ))}
    </div>
  );
}
export function RoleOptions({
  value,
  onChange,
  self = false,
}: {
  value: Role[];
  onChange: (roles: Role[]) => void;
  self?: boolean;
}) {
  const { options, load } = useRoles();
  useEffect(() => void load(), [load]);
  return (
    <div className="ac-options">
      {options.map(({ role: r, label }) => (
        <Tooltip key={r} className="d-grid" text={self && r === "admin" ? "Tidak dapat mengubah peran Admin pada akun sendiri" : undefined}>
        <label>
          <Checkbox
            checked={value.includes(r)}
            disabled={self && r === "admin"}
            onChange={() => onChange(toggle(value, r))}
          />
          {labels[r] ?? label ?? r}
          {self && r === "admin" && (
            <LockKeyhole size={14} className="ms-auto" aria-hidden="true" />
          )}
        </label>
        </Tooltip>
      ))}
    </div>
  );
}
