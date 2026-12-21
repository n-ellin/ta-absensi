import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { X } from "lucide-react";
import { ALL_ROLES } from "@/core/dummy/session";
import {
  FilterBar,
  SearchBox,
  ToggleSwitch,
} from "@/features/master-data/components/common";
import type { useAccountList } from "../hooks/useAccounts";
import { labels, toggle } from "../roles";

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
          multiple
          variant="filter"
          filterLabel="Peran"
          value={l.role}
          onChange={(values) => l.setRole(ALL_ROLES.filter((role) => values.includes(role)))}
          options={ALL_ROLES.map((value) => ({ value, label: labels[value] }))}
        />
        <Dropdown
          variant="filter"
          filterLabel="Status"
          value={l.status}
          onChange={l.setStatus}
          options={statuses}
        />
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
            <Button variant="custom"
              type="button"
              key={r}
              className="md-tag-pill"
              aria-label={"Hapus filter " + labels[r]}
              onClick={() => l.setRole(toggle(l.role, r))}
            >
              {labels[r]}
              <X size={12} />
            </Button>
          ))}
        </div>
      )}
    </>
  );
}
