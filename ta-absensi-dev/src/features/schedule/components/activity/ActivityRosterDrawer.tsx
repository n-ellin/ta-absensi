import { useCallback } from "react";
import { createPortal } from "react-dom";
import { CircleCheck, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StateBox } from "@/components/ui/StateBox";
import { useData } from "@/features/reporting/shared";
import { STATUS_BADGE_CLASS } from "@/features/student-attendance/utils";
import { useDrawer } from "@/features/teacher-attendance/hooks/useDrawer";
import type { ActivityClass, CorrectionTarget } from "../../interface/activityAttendance";
import { fetchRoster } from "../../services/activityAttendanceService";
import { activityTime } from "../../utils/activityAttendance";
import { formatShortDate } from "../../utils/date";
import { ActivityBadge, EntrySource, StatusBadge } from "./ActivityBadges";
import { StudentAvatar } from "./StudentAvatar";

/** Daftar peserta satu kelas. `onCorrect` hanya diisi untuk peran yang boleh mengoreksi. */
export function ActivityRosterDrawer({ target: { activityId, classId }, onClose, onCorrect }: {
  target: ActivityClass;
  onClose: () => void;
  onCorrect?: (target: CorrectionTarget) => void;
}) {
  const { cls, dismiss } = useDrawer(onClose);
  const load = useCallback((signal: AbortSignal) => fetchRoster({ activityId, classId }, signal), [activityId, classId]);
  const { data, error, retry } = useData(load);
  const people = data?.participants ?? [];
  const filled = people.filter((p) => p.status).length;
  const title = `Daftar Peserta${data ? ` — ${data.name}` : ""}`;

  return createPortal(
    <div className={`journal-drawer-backdrop presence-backdrop ${cls}`} role="dialog" aria-modal="true" aria-label={title} onClick={() => dismiss()}>
      <aside className={`journal-drawer activity-drawer presence-drawer ${cls}`} onClick={(e) => e.stopPropagation()}>
        <div className="journal-drawer-head">
          <div className="d-flex align-items-start justify-content-between gap-2">
            <h3>{title}</h3>
            <Button variant="custom" type="button" className="btn btn-sm" aria-label="Tutup daftar peserta" autoFocus onClick={() => dismiss()}>
              <X size={18} />
            </Button>
          </div>
          {data && (
            <>
              <p>{formatShortDate(data.date)} · {data.class_name} · {people.length} siswa</p>
              <div className="d-flex flex-wrap gap-2 mt-2">
                <ActivityBadge icon={CircleCheck} className={STATUS_BADGE_CLASS.hadir}>{`${filled} terisi`}</ActivityBadge>
                {filled < people.length && (
                  <ActivityBadge icon={Clock} className={STATUS_BADGE_CLASS.sakit}>{`${people.length - filled} belum diabsen Wali Kelas`}</ActivityBadge>
                )}
              </div>
            </>
          )}
        </div>
        <div className="journal-drawer-body">
          {error ? (
            <StateBox kind="error" text={error} onRetry={retry} />
          ) : !data ? (
            <StateBox kind="loading" />
          ) : people.length === 0 ? (
            <StateBox kind="empty" text="Belum ada siswa di kelas ini." />
          ) : (
            <ul className="list-unstyled mb-0">
              {people.map((p) => (
                <li key={p.student_id} className="activity-person">
                  <StudentAvatar name={p.student_name} />
                  <div className="me-auto">
                    <div className="fw-medium">{p.student_name}</div>
                    {p.leave_request_outcome && <EntrySource source={p.source} outcome={p.leave_request_outcome} filled />}
                  </div>
                  <StatusBadge status={p.status} />
                  {onCorrect && !p.status && (
                    <Button
                      variant="custom"
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      aria-label={`Input absensi ${p.student_name}`}
                      onClick={() =>
                        dismiss(() =>
                          onCorrect({
                            activityId,
                            classId,
                            attendanceId: null,
                            updatedAt: null,
                            studentId: p.student_id,
                            studentName: p.student_name,
                            activityName: data.name,
                            date: data.date,
                            time: activityTime(data),
                            className: data.class_name,
                            status: null,
                            sourceLabel: null,
                            note: null,
                          }),
                        )
                      }
                    >
                      Input
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="journal-drawer-foot text-end">
          <Button variant="custom" type="button" className="btn btn-outline-secondary" onClick={() => dismiss()}>Tutup</Button>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
