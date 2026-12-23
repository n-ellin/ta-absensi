import { Link } from "react-router-dom";
import { Archive, ChevronRight } from "lucide-react";
import { useHasRole } from "@/core/dummy/session";
import {
  ButtonLink,
  Card,
  DataTable,
  ListState,
  PageHeader,
  Pagination,
  StatusBadge,
  useSim,
  EmptyBox,
} from "@/features/master-data/components/common";
import { AccountFilters } from "../components/AccountFilters";
import { RoleTags } from "../components/Roles";
import { useAccountList } from "../hooks/useAccounts";
import { base, type Account } from "../types";

export function AccountList() {
  const list = useAccountList();
  const isAdmin = useHasRole("admin");
  const [sim] = useSim();
  const p = list.paging;
  return (
    <div className="md-page ac-list">
      <PageHeader
        title="Daftar Akun"
        action={
          isAdmin ? (
            <ButtonLink plus to={base + "/tambah"}>
              Tambah Akun Staf
            </ButtonLink>
          ) : undefined
        }
      />
      <AccountFilters list={list} />
      <Card>
        <ListState
          sim={list.loading ? "loading" : list.error ? "error" : sim === "empty" ? "" : sim}
          entity="akun"
          onRetry={list.retry}
        >
          {!list.total || sim === "empty" ? (
            <EmptyBox
              title="Akun tidak ditemukan"
              hint="Coba ubah kata kunci atau filter pencarian"
            />
          ) : (
            <>
              <DataTable<Account>
                rows={p.slice}
                empty="Akun tidak ditemukan"
                columns={[
                  {
                    header: "Nama",
                    primary: true,
                    render: (a) => a.name,
                  },
                  { header: "Surel", render: (a) => a.email },
                  {
                    header: "Peran",
                    render: (a) => <RoleTags roles={a.roles} />,
                  },
                  {
                    header: "Status",
                    align: "center",
                    badge: true,
                    render: (a) => (
                      <div className="ac-tags flex-nowrap justify-content-center">
                        <StatusBadge aktif={a.active} />
                        {a.archived && (
                          <span className="md-tag-pill">
                            <Archive size={14} /> Arsip
                          </span>
                        )}
                      </div>
                    ),
                  },
                  {
                    header: "Aksi",
                    render: (a) => (
                      <Link
                        className="md-btn md-btn--sm md-btn--outline"
                        to={base + "/" + a.id}
                      >
                        Detail <ChevronRight size={14} />
                      </Link>
                    ),
                  },
                ]}
              />
              <Pagination
                {...p}
                total={list.total}
                shown={p.slice.length}
                unit="akun"
                onPage={p.setPage}
              />
            </>
          )}
        </ListState>
      </Card>
    </div>
  );
}
