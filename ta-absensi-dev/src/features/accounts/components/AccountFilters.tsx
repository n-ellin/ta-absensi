import { useState, useRef, useEffect, type ReactNode } from "react";
import { ChevronDown, Check, X } from "lucide-react";
import { ALL_ROLES } from "@/core/dummy/session";
import { usePresence } from "@/hooks/usePresence";
import {
  FilterBar,
  SearchBox,
  ToggleSwitch,
} from "@/features/master-data/components/common";
import type { useAccountList } from "../hooks/useAccounts";
import { RoleOptions } from "./Roles";
import { labels, toggle } from "../roles";

function Dropdown({
  title,
  children,
}: {
  title: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { mounted, state } = usePresence(open);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div
      className="ac-filter"
      ref={ref}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          ref.current?.querySelector("button")?.focus();
        }
      }}
    >
      <button
        type="button"
        className="md-select-pill"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {title}
        <ChevronDown size={16} />
      </button>
      {mounted && (
        <div inert={!open} className={"ac-menu presence-dropdown is-" + state}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

const statuses = [
  { value: "", label: "Semua" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Tidak Aktif" },
];
export function AccountFilters({
  list: l,
}: {
  list: ReturnType<typeof useAccountList>;
}) {
  return (
    <>
      <FilterBar>
        <SearchBox
          value={l.query}
          onChange={l.setQuery}
          placeholder="Cari nama atau surel..."
        />
        <Dropdown
          title={
            l.role.length ? "Peran (" + l.role.length + ")" : "Peran : Semua"
          }
        >
          {() => (
            <RoleOptions
              options={ALL_ROLES}
              value={l.role}
              onChange={l.setRole}
            />
          )}
        </Dropdown>
        <Dropdown
          title={
            "Status : " + statuses.find((s) => s.value === l.status)?.label
          }
        >
          {(close) =>
            statuses.map((s) => (
              <button
                type="button"
                key={s.value}
                aria-pressed={s.value === l.status}
                onClick={() => {
                  l.setStatus(s.value);
                  close();
                }}
              >
                {s.label}
                {s.value === l.status && <Check size={14} />}
              </button>
            ))
          }
        </Dropdown>
        <ToggleSwitch
          label="Tampilkan Arsip"
          checked={l.archive}
          onChange={l.setArchive}
        />
      </FilterBar>
      {l.role.length > 0 && (
        <div className="ac-tags">
          Filter aktif:{" "}
          {l.role.map((r) => (
            <button
              type="button"
              key={r}
              className="md-tag-pill"
              aria-label={"Hapus filter " + labels[r]}
              onClick={() => l.setRole(toggle(l.role, r))}
            >
              {labels[r]}
              <X size={12} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
