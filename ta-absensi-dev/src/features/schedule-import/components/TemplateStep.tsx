import { Button } from "@/components/ui/Button";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Columns3, Download, FileText, List, PencilLine,
} from "lucide-react";
import type { ScheduleImport } from "../hooks/useScheduleImport";
import { ActionButton, CardTitle } from "./common";

const GUIDE = [
  { icon: Download, title: "Unduh template", text: "Unduh file Excel kosong dengan kolom yang sudah baku." },
  { icon: PencilLine, title: "Isi template", text: "Pindahkan jadwal hasil Asc Timetables ke template sesuai format kolom." },
  { icon: BadgeCheck, title: "Unggah dan validasi", text: "Periksa baris yang valid sebelum jadwal disimpan." },
];

const COLUMNS = [
  ["Hari", "Format: Senin–Sabtu, contoh: Senin"],
  ["Jam Mulai", "Format JJ:MM, contoh 07:00"],
  ["Jam Selesai", "Format JJ:MM, contoh 08:30"],
  ["Nama Kelas", "Contoh: X TKJ 1"],
  ["Kode Mata Pelajaran", "Contoh: MTK-10"],
  ["Email Guru", "Contoh: budi@eabsensi.sch.id"],
];

export function TemplateStep({ flow, onBack }: { flow: ScheduleImport; onBack: () => void }) {
  return (
    <>
      <section className="imp-card">
        <CardTitle icon={<List size={18} />}>Cara impor jadwal</CardTitle>
        <ol className="row g-3 list-unstyled mb-0 border-top pt-1">
          {GUIDE.map(({ icon: Icon, title, text }) => (
            <li key={title} className="col-12 col-md-4 d-flex gap-3">
              <span className="imp-icon"><Icon size={16} /></span>
              <div>
                <h3 className="imp-subtitle">{title}</h3>
                <p className="imp-muted mb-0">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="imp-card">
        <CardTitle icon={<Columns3 size={18} />}>Kolom template</CardTitle>
        <dl className="row g-2 g-lg-3 mb-0 border-top pt-1">
          {COLUMNS.map(([name, hint]) => (
            <div key={name} className="col-12 col-sm-6 col-xl-4">
              <div className="imp-tile">
                <dt className="imp-subtitle">{name}</dt>
                <dd className="imp-muted mb-0">{hint}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="imp-card imp-download">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <h2 className="imp-card__title d-flex align-items-center gap-2">
            <FileText size={18} /> Template Pola Jadwal Mingguan
          </h2>
          <span className="imp-badge">FORMAT .XLSX</span>
        </div>
        <p className="small mb-3 opacity-75">
          Isi template sesuai hasil jadwal dari Asc Timetables, lalu lanjut ke langkah berikutnya
        </p>
        <Button variant="custom"
          type="button"
          className="btn imp-download__btn w-100 fw-semibold d-flex align-items-center justify-content-center gap-2"
          disabled={flow.busy === "download"}
          onClick={flow.download}
        >
          {flow.busy === "download" ? (
            <><span className="spinner-border spinner-border-sm" aria-hidden="true" /> Memproses...</>
          ) : (
            <><Download size={16} /> Unduh template Excel</>
          )}
        </Button>
      </section>

      <div className="imp-footer">
        <ActionButton variant="outline" onClick={onBack}>
          <ArrowLeft size={16} /> Kembali
        </ActionButton>
        <ActionButton className="imp-footer__primary" onClick={() => flow.setStep(1)}>
          Lanjut ke unggah <ArrowRight size={16} />
        </ActionButton>
      </div>
    </>
  );
}
