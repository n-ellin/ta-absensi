import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/core/store/authStore";
import { migrationService, type MigrationRecord } from "./services/migrationService";
import { usePaged } from "@/features/master-data/components/common";
import { useEffect, useState } from "react";
import { Pagination } from "@/components/ui/Pagination";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { StateBox } from "@/components/ui/StateBox";
import { usePresence } from "@/hooks/usePresence";
import { HISTORY, HISTORY_DETAIL } from "./data/migration";
import "./migration.css";

type Phase = "loading" | "error" | "ready";

export function HistorySection({ isAdminPage = false }: { isAdminPage?: boolean }) {
  const [params] = useSearchParams();
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const hist = demo ? params.get("hist") : null; // loading | error | empty | derr
  const [phase, setPhase] = useState<Phase>("loading");
  const [records, setRecords] = useState<MigrationRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected,setSelected] = useState<string | null>(null);
  const [remoteDetail,setRemoteDetail] = useState<typeof HISTORY_DETAIL | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [detail, setDetail] = useState(false);
  const [detailErr, setDetailErr] = useState(false);
  const [closingDetail, setClosingDetail] = useState(false);
  const detailPresence = usePresence(detail && !closingDetail);
  const detailCls =
    detailPresence.state === "entering" ? "is-entering" : "is-leaving";
  const dismissDetail = () => {
    setClosingDetail(true);
    window.setTimeout(() => {
      setDetail(false);
      setClosingDetail(false);
    }, 180);
  };

  useEffect(() => {
    if (!demo) {
      let active = true;
      setPhase("loading");
      migrationService
        .history({ page, limit: 10 })
        .then((data) => {
          if (!active) return;
          setRecords(data.items ?? []);
          setTotalPages(Math.max(1, data.meta?.total_pages ?? 1));
          setPhase("ready");
        })
        .catch(() => {
          if (active) setPhase("error");
        });
      return () => { active = false; };
    }
    if (hist === "loading") return;
    const t = setTimeout(
      () => setPhase(hist === "error" && attempt === 0 ? "error" : "ready"),
      400,
    );
    return () => clearTimeout(t);
  }, [hist, attempt, token, demo, page]);

  const rows: typeof HISTORY = !demo ? records.map(r => ({
    id: String(r.id), at: new Date(r.executed_at).toLocaleString("id-ID"), actor: r.executed_by.name,
    type: r.type === "grade_promotion" ? "Kenaikan Kelas" : "Transisi Semester",
    period: r.from_academic_year.name + " (Sem " + r.from_semester + ") → " + (r.to_academic_year?.name ?? r.from_academic_year.name) + " (Sem " + r.to_semester + ")",
    promoted: r.promoted_students_count, graduated: r.graduated_students_count, newClasses: r.created_classes_count, note: !!r.notes,
  })) : hist === "empty" ? [] : HISTORY;
  const demoPg = usePaged(rows, JSON.stringify([hist]));
  const pg = demo
    ? demoPg
    : {
        slice: rows,
        page,
        pages: totalPages,
        offset: (page - 1) * 10,
        setPage,
      };

  const retry = () => {
    setPhase("loading");
    setAttempt((a) => a + 1);
  };

  const detailData = demo ? HISTORY_DETAIL : remoteDetail;
  useEffect(() => {
    if (demo || !selected || !detail) return;
    let active = true;
    migrationService.historyDetail(selected).then(r => {
      if (active) setRemoteDetail({
        title: new Date(r.executed_at).toLocaleString("id-ID") + " · " + r.executed_by.name,
        stats: ["Siswa naik kelas: " + r.promoted_students_count, "Siswa lulus: " + r.graduated_students_count, "Kelas baru: " + r.created_classes_count],
        notes: Object.entries(r.notes ?? {}).map(([key,value]) => key.replace(/_/g," ") + ": " + JSON.stringify(value)),
      });
    }).catch(() => { if (active) setDetailErr(true); });
    return () => { active = false; };
  }, [selected, detail, demo]);
  const openDetail = (id: string) => {
    setSelected(id); setRemoteDetail(null);
    setDetailErr(hist === "derr");
    setDetail(true);
  };

  return (
    <div className="mg-page">
      {isAdminPage && (
        <div className="mg-followup-card">
          <div className="mg-followup-card__title">Tindak lanjut pasca-migrasi</div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/manajemen-wali-kelas" className="mg-btn mg-btn--outline">
              Manajemen Wali Kelas
            </Link>
            <Link to="/data-master/kelas" className="mg-btn mg-btn--outline">
              Data Kelas: buat kelas X
            </Link>
            <Link to="/data-master/siswa" className="mg-btn mg-btn--outline">
              Data Siswa: koreksi kelas
            </Link>
            <Link to="/manajemen-akun" className="mg-btn mg-btn--outline">
              Manajemen Akun: aktivasi/mutasi
            </Link>
          </div>
        </div>
      )}

      <section className="mg-card">
        {!isAdminPage && (
          <div className="mg-card__head justify-content-between">
            <div>
              <div>Riwayat Migrasi Tahun Ajaran</div>
              <div className="fw-normal text-secondary" style={{ fontSize: "0.78125rem" }}>
                Catatan seluruh migrasi, hanya untuk dibaca.
              </div>
            </div>
          </div>
        )}

        {phase === "loading" && (
          <div className="p-4">
            <StateBox kind="loading" />
          </div>
        )}
        {phase === "error" && (
          <div className="p-4">
            <StateBox kind="error" text="Gagal memuat riwayat migrasi" onRetry={retry} />
          </div>
        )}
        {phase === "ready" && rows.length === 0 && (
          <div className="p-4">
            <StateBox kind="empty" text="Belum ada riwayat migrasi tahun ajaran" />
          </div>
        )}

        {phase === "ready" && rows.length > 0 && (
          <>
            <div className="mg-table-wrap">
              <Table className="mg-table">
                <thead>
                  <tr>
                    <th>Tanggal &amp; Waktu</th>
                    <th>Jenis</th>
                    <th>Tahun Ajaran &amp; Semester</th>
                    <th>Siswa Naik Kelas</th>
                    <th>Siswa Lulus</th>
                    <th>Kelas Baru Dibuat</th>
                    <th>Pelaku</th>
                  </tr>
                </thead>
                <tbody>
                  {pg.slice.map((r) => (
                    <tr key={r.id}>
                      <td className="text-nowrap">{r.at}</td>
                      <td>
                        <span className="mg-pill mg-pill--neutral">{r.type}</span>
                      </td>
                      <td>{r.period}</td>
                      <td>{r.promoted}</td>
                      <td>{r.graduated}</td>
                      <td>{r.newClasses}</td>
                      <td>
                        <div className="d-flex flex-column align-items-start gap-1">
                          <span>{r.actor}</span>
                          {r.note && (
                            <Button variant="custom"
                              type="button"
                              className="mg-pill mg-pill--note"
                              onClick={() => openDetail(r.id)}
                            >
                              Ada Catatan
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            <Pagination
              page={pg.page}
              pages={pg.pages}
              total={rows.length}
              offset={pg.offset}
              shown={pg.slice.length}
              unit="item"
              onPage={pg.setPage}
              className="border-top px-4 py-3"
            />
          </>
        )}
      </section>

      {detailPresence.mounted && (
        <div
          className={`mg-backdrop presence-backdrop ${detailCls}`}
          role="dialog"
          aria-modal="true"
          onClick={dismissDetail}
        >
          <div
            className={`mg-modal presence-dialog ${detailCls}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h3 className="fw-bold mb-0" style={{ fontSize: "1rem", color: "#282333" }}>
                Detail riwayat migrasi
              </h3>
              <Button variant="custom"
                type="button"
                className="btn btn-sm p-1 border-0 text-secondary"
                aria-label="Tutup"
                onClick={dismissDetail}
              >
                <X size={18} />
              </Button>
            </div>
            {detailErr ? (
              <StateBox kind="error" text="Detail riwayat migrasi tidak dapat dimuat" />
            ) : !detailData ? <StateBox kind="loading" /> : (
              <>
                <p className="small text-secondary mb-3">{detailData.title}</p>
                <ul className="small ps-3 mb-3">
                  {detailData.stats.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <div className="fw-bold small mb-1">Catatan Khusus</div>
                <ul className="small ps-3 mb-0">
                  {detailData.notes.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </>
            )}
            <div className="d-flex justify-content-end mt-4">
              <Button variant="custom"
                type="button"
                className="mg-btn mg-btn--outline"
                onClick={dismissDetail}
              >
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
