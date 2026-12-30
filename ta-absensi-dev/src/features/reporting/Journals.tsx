import { Download } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { StateBox } from "@/components/ui/StateBox";
import { JournalDetailModal } from "./components/JournalDetailModal";
import { JournalExportModal } from "./components/JournalExportModal";
import { JournalFilterSheet } from "./components/JournalFilterSheet";
import { JournalFormModal } from "./components/JournalFormModal";
import { JournalRecapTable, JournalSummary } from "./components/JournalRecap";
import { JournalCards, JournalTable } from "./components/JournalRows";
import { JournalTeacherDrawer } from "./components/JournalTeacherDrawer";
import { JournalToolbar } from "./components/JournalToolbar";
import { useJournalExport } from "./hooks/useJournalExport";
import { useJournals } from "./hooks/useJournals";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const TEXT = {
  teacher: {
    title: "Riwayat Jurnal",
    subtitle: "Jurnal mengajar pada jadwal pelajaran hari efektif milik Anda",
    empty: "Belum ada data jurnal pada rentang tanggal ini. Ubah rentang tanggal atau filter untuk melihat jurnal lainnya.",
    error: "Gagal memuat riwayat.",
  },
  recap: {
    title: "Rekap Jurnal Mengajar",
    subtitle: "Pantau kelengkapan pengisian jurnal mengajar seluruh guru",
    empty: "Belum ada data jurnal pada filter ini. Ubah rentang tanggal atau filter untuk melihat rekap jurnal.",
    error: "Gagal memuat rekap jurnal.",
  },
  manage: {
    title: "Kelola Jurnal",
    subtitle: "Koreksi jurnal terisi dan isi manual jurnal kosong",
    empty: "Belum ada data jurnal pada filter ini. Ubah rentang tanggal atau filter untuk melihat jadwal pelajaran lainnya.",
    error: "Gagal memuat data jurnal.",
  },
};

export default function Journals() {
  const journals = useJournals();
  const rekap = useJournalExport(journals);
  const { teacher, recap, admin, state, rows, selected, drill, today } = journals;
  const phone = useMediaQuery("(max-width: 767.98px)") && teacher;
  const text = TEXT[teacher ? "teacher" : recap ? "recap" : "manage"];
  const actions = { view: { teacher, admin, today }, busy: rekap.busy, onOpen: journals.open, onDownload: rekap.downloadPdf };

  return (
    <section className="school-report journal-page">
      <header>
        <div>
          <h1>{text.title}</h1>
          <p>{text.subtitle}</p>
        </div>
        {(teacher || recap) && !phone && (
          <Button disabled={rekap.disabled} onClick={rekap.start}>
            <Download size={15} /> {rekap.busy && recap ? "Menyiapkan file…" : teacher ? "Export Rekap" : "Export Excel"}
          </Button>
        )}
      </header>
      {admin && (
        <nav className="journal-tabs" aria-label="Halaman jurnal">
          <NavLink to="/kelola-jurnal">Kelola Jurnal</NavLink>
          <NavLink to="/rekap-jurnal">Rekap Jurnal Mengajar</NavLink>
        </nav>
      )}
      {phone ? (
        <div className="journal-phone-actions grid grid-cols-2 gap-2.5">
          <JournalFilterSheet sheet={journals.sheet} />
          <Button variant="outline" type="button" disabled={rekap.disabled} onClick={rekap.start}><Download size={18} /> Export Rekap</Button>
        </div>
      ) : (
        <JournalToolbar journals={journals} />
      )}

      {state === "default" ? (
        <>
          {recap && <JournalSummary summary={journals.summary} />}
          {teacher && <JournalCards rows={rows} {...actions} />}
          <div className="panel journal-panel">
            {recap ? <JournalRecapTable groups={journals.groups} onOpen={journals.openGroup} /> : <JournalTable rows={rows} {...actions} />}
            <Pagination {...journals.paging} />
          </div>
        </>
      ) : state !== "invalid" && (
        <div className="panel">
          {state === "loading" && <StateBox kind="loading" />}
          {state === "error" && <StateBox kind="error" text={text.error} onRetry={journals.reload} />}
          {state === "empty" && <StateBox kind="empty" text={text.empty} />}
        </div>
      )}

      {selected?.editing && (
        <JournalFormModal key={selected.entry.schedule_id} entry={selected.entry} admin={admin} onClose={journals.close} onReload={journals.reload} />
      )}
      {selected && !selected.editing && (
        <JournalDetailModal entry={selected.entry} today={today} teacher={teacher} busy={rekap.busy} onDownload={() => void rekap.downloadPdf(selected.entry)} onClose={journals.close} />
      )}
      {teacher && <JournalExportModal rekap={rekap} />}
      {drill && (
        <JournalTeacherDrawer range={journals.range} entries={drill} busy={rekap.busy} onDownload={rekap.downloadPdf} onClose={journals.closeGroup} />
      )}
    </section>
  );
}
