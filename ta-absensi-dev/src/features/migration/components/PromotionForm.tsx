import { Info } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Table } from "@/components/ui/Table";
import { EFFECTS } from "../data/migration";
import { usePromotionForm } from "../hooks/usePromotionForm";
import type { PromotionValues } from "../schemas/promotionSchema";
import type { Preview } from "../services/migrationService";
import { CooldownNotice } from "./CooldownNotice";
import { StatCards } from "./StatCards";

const STATUS = {
  auto: ["Otomatis", "mg-pill mg-pill--neutral"],
  existing_target: ["Sudah Ada (Digabung)", "mg-pill mg-pill--s2"],
  manual_required: ["Perlu Nama Manual", "mg-pill mg-pill--s2"],
} as const;

const NEXT_LEVEL: Record<number, string> = { 10: "XI", 11: "XII" };

export function PromotionForm({
  preview,
  initial,
  onCancel,
  onSubmit,
}: {
  preview: Preview;
  initial: PromotionValues | null;
  onCancel: () => void;
  onSubmit: (values: PromotionValues) => void;
}) {
  const form = usePromotionForm(preview, initial);
  const { values, parsed, errorOf, touch } = form;
  const { impact } = preview;

  return (
    <div className="mg-page mg-page--form">
      <h1 className="page-header__title">Tinjau kenaikan kelas</h1>

      <CooldownNotice preview={preview} form={form} />

      <StatCards
        items={[
          ["Siswa naik kelas", impact.promoted_students_count],
          ["Siswa lulus (dinonaktifkan)", impact.graduated_students_count],
          ["Tanpa kelas (dilewati)", impact.unaffected_classless_count],
          ["Kelas baru dibuat", impact.created_classes_count],
          ["Kelas lama dinonaktifkan", impact.deactivated_old_classes_count],
        ]}
      />

      <Alert variant="info" icon={<Info size={20} />}>
        <strong className="mg-note__title">
          {preview.requires_manual_year_name
            ? "Nama tahun ajaran baru tidak terdeteksi"
            : `Tahun ajaran baru: ${preview.from_academic_year.name} → ${preview.target_academic_year_name}`}
        </strong>
        <span className="mg-note__text">
          Tanggal berakhir tahun ajaran lama diisi otomatis jika masih kosong.
        </span>
      </Alert>

      {preview.requires_manual_year_name && (
        <div className="mg-year-field">
          <Input
            containerClassName="mb-0"
            label="Nama tahun ajaran baru"
            placeholder="Contoh: 2027/2028"
            value={values.year}
            onChange={(e) => form.setYear(e.target.value)}
            onBlur={() => touch("year")}
            error={errorOf("year")}
          />
        </div>
      )}

      <div className="mg-card">
        <div className="mg-table-wrap">
          <Table className="mg-table">
            <thead>
              <tr>
                <th>Kelas Lama</th>
                <th>Tingkat Baru</th>
                <th>Nama Kelas Baru</th>
                <th>Status Pemetaan</th>
                <th>Jumlah Siswa</th>
              </tr>
            </thead>
            <tbody>
              {preview.class_mappings.map((row) => {
                const id = row.old_class_id;
                const [label, pill] = STATUS[row.status];
                return (
                  <tr key={id}>
                    <td>{row.old_class_name}</td>
                    <td>{NEXT_LEVEL[row.grade_level]}</td>
                    <td className="mg-table__name">
                      {row.status === "manual_required" ? (
                        <Input
                          containerClassName="mb-0"
                          aria-label={`Nama kelas baru untuk ${row.old_class_name}`}
                          placeholder="Isi nama kelas baru"
                          value={values.names[id]}
                          onChange={(e) => form.setName(id, e.target.value)}
                          onBlur={() => touch(`names.${id}`)}
                          error={errorOf(`names.${id}`)}
                        />
                      ) : (
                        row.new_class_name
                      )}
                    </td>
                    <td>
                      <span className={pill}>{label}</span>
                      {row.status === "existing_target" && (
                        <div className="mg-table__hint">Tidak membuat duplikat</div>
                      )}
                    </td>
                    <td>{row.student_count}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      </div>

      <Alert variant="info" icon={<Info size={20} />}>
        <strong className="mg-note__title">Efek yang terjadi sekaligus</strong>
        <ol className="mg-note__text mg-note__list">
          {EFFECTS.map((effect) => (
            <li key={effect}>{effect}</li>
          ))}
        </ol>
      </Alert>

      <div className="mg-action-bar">
        <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={onCancel}>
          Batal
        </Button>
        <Button
          variant="custom"
          type="button"
          className="mg-btn mg-btn--danger"
          disabled={!parsed}
          onClick={() => parsed && onSubmit(parsed)}
        >
          Jalankan
        </Button>
      </div>
    </div>
  );
}
