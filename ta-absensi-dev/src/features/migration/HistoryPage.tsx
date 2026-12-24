import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import { StateBox } from "@/components/ui/StateBox";
import { useHasRole } from "@/core/dummy/session";
import { HistoryDetail } from "./components/HistoryDetail";
import { HistoryTable } from "./components/HistoryTable";
import { HISTORY_LIMIT, useMigrationHistory } from "./hooks/useMigrationHistory";
import "./migration.css";

const FOLLOW_UPS = [
  ["/manajemen-wali-kelas", "Manajemen Wali Kelas"],
  ["/data-master/kelas", "Data Kelas: buat kelas X"],
  ["/data-master/siswa", "Data Siswa: koreksi kelas"],
  ["/manajemen-akun", "Manajemen Akun: aktivasi/mutasi"],
];

export function HistoryPage() {
  const isAdmin = useHasRole("admin");
  const isWaka = useHasRole("waka_kurikulum");
  const { history, page, selected, detail, goTo, retry, open, close } = useMigrationHistory();

  return (
    <div className="mg-page">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Riwayat Migrasi Tahun Ajaran</h1>
          <p className="page-header__subtitle">Catatan seluruh migrasi, hanya untuk dibaca.</p>
        </div>
        {isWaka && (
          <Link to="/migrasi-tahun-ajaran" className="mg-btn mg-btn--outline">
            <ArrowLeft size={14} /> Kembali
          </Link>
        )}
      </div>

      {isAdmin && (
        <div className="mg-followup-card">
          <div className="mg-followup-card__title">Tindak lanjut pasca-migrasi</div>
          <div className="mg-followup-card__links">
            {FOLLOW_UPS.map(([to, label]) => (
              <Link key={to} to={to} className="mg-btn mg-btn--outline">
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}

      {history === "loading" && <StateBox kind="loading" />}
      {history === "error" && <StateBox kind="error" text="Gagal memuat riwayat migrasi" onRetry={retry} />}
      {typeof history !== "string" && (
        <section className="mg-card">
          {history.items.length === 0 ? (
            <StateBox kind="empty" text="Belum ada riwayat migrasi tahun ajaran" />
          ) : (
            <>
              <HistoryTable items={history.items} onOpen={open} />
              <Pagination
                page={page}
                pages={history.meta.total_pages}
                total={history.meta.total}
                offset={(page - 1) * HISTORY_LIMIT}
                shown={history.items.length}
                unit="item"
                onPage={goTo}
                className="border-top px-3 py-3"
              />
            </>
          )}
        </section>
      )}

      {selected !== null && <HistoryDetail detail={detail} onClose={close} />}
    </div>
  );
}
