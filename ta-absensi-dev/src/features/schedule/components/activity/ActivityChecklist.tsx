import { ArrowLeft, Check, CircleAlert, Info, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { StateBox } from "@/components/ui/StateBox";
import { AccessDenied } from "@/core/routes/RoleGuard";
import { StateCard } from "@/features/student-attendance/components/StateCard";
import { STATUS_BADGE_CLASS } from "@/features/student-attendance/utils";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useActivityChecklist } from "../../hooks/useActivityChecklist";
import type { ActivityClass } from "../../interface/activityAttendance";
import { activityTime, formatDayDate } from "../../utils/activityAttendance";
import { ActivityBadge, ProgressBadge } from "./ActivityBadges";
import { ChecklistCards, ChecklistTable } from "./ChecklistRows";
import { ChecklistNoteModal } from "./ChecklistNoteModal";
import { useChecklistNote } from "../../hooks/useChecklistNote";
import "./activity.css";

const BACK = "/kegiatan-sekolah";

const BLOCKED = {
  missing: {
    icon: <CircleAlert size={36} />,
    title: "Kegiatan sekolah tidak ditemukan",
    text: "Kegiatan mungkin sudah dibatalkan atau dihapus oleh Admin.",
  },
  "not-participant": {
    icon: <Info size={36} />,
    title: "Kelas Anda tidak terdaftar sebagai peserta kegiatan ini",
    text: "Hubungi Admin atau Waka Kurikulum bila kelas seharusnya ikut kegiatan ini.",
  },
};

export function ActivityChecklist(target: ActivityClass) {
  const form = useActivityChecklist(target);
  const note = useChecklistNote(form.setNote);
  const phone = useMediaQuery("(max-width: 767.98px)");
  const { roster, rows, blocked } = form;
  const locked = form.saving || form.conflict;

  if (blocked === "forbidden")
    return <AccessDenied message="Anda hanya dapat mengelola absensi kegiatan di kelas perwalian Anda." />;

  return (
    <div className="activity-page">
      <Link to={BACK} className="btn btn-outline-secondary activity-small-btn activity-back">
        <ArrowLeft size={18} aria-hidden="true" /> {phone ? "Kembali" : "Kembali ke Kegiatan Sekolah"}
      </Link>
      {blocked ? (
        <StateCard {...BLOCKED[blocked]}>
          <Link to={BACK} className="btn btn-dark">Kembali ke Kegiatan Sekolah</Link>
        </StateCard>
      ) : (
        <>
          <div>
            <h1 className="page-header__title">{roster?.name ?? "Absensi Kegiatan"}</h1>
            {roster && <p className="page-header__subtitle">{formatDayDate(roster.date)} · {roster.class_name} · {activityTime(roster)}</p>}
          </div>
          {form.error ? (
            <StateBox kind="error" text={form.error} onRetry={form.retry} />
          ) : !roster ? (
            <StateBox kind="loading" />
          ) : (
            <>
              {form.conflict && (
                <Alert variant="warning" action={{ label: "Muat Ulang Data Terbaru", onClick: form.reload }}>
                  Sebagian data telah diperbarui oleh Admin/Waka atau sinkronisasi izin sejak halaman dibuka. Muat ulang data
                  terbaru sebelum menyimpan agar perubahan tersebut tidak tertimpa.
                </Alert>
              )}
              <div className="activity-checklist-bar">
                <Button variant="custom" type="button" className="btn activity-btn-soft" disabled={locked || form.filled === rows.length} onClick={form.markAllPresent}>
                  <Check size={18} aria-hidden="true" /> Pilih Semua Hadir
                </Button>
                <div className="d-flex gap-2">
                  <ActivityBadge icon={Users} className={STATUS_BADGE_CLASS.dispensasi}>{`${rows.length} siswa`}</ActivityBadge>
                  <ProgressBadge filled={form.filled} total={rows.length} />
                </div>
              </div>
              {phone ? (
                <ChecklistCards rows={rows} disabled={locked} onStatus={form.setStatus} onEditNote={note.open} />
              ) : (
                <ChecklistTable rows={rows} disabled={locked} onStatus={form.setStatus} onNote={form.setNote} />
              )}
              {form.saveError && <Alert>{form.saveError}</Alert>}
              <div className="activity-save">
                <span>{form.filled} dari {rows.length} siswa terisi · boleh disimpan bertahap</span>
                {!phone && <Link to={BACK} className="btn btn-outline-secondary">Batal</Link>}
                <Button type="button" className="activity-auto" isLoading={form.saving} disabled={!form.canSave} onClick={() => void form.save()}>
                  {!form.saving && <Check size={18} aria-hidden="true" />} Simpan Absensi
                </Button>
              </div>
              {note.target && <ChecklistNoteModal note={note} />}
            </>
          )}
        </>
      )}
    </div>
  );
}
