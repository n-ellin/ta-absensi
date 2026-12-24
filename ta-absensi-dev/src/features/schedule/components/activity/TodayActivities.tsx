import { Calendar, Check, ChevronRight, Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { StateBox } from "@/components/ui/StateBox";
import { STATUS_BADGE_CLASS } from "@/features/student-attendance/utils";
import { useTodayActivities } from "../../hooks/useActivityHistory";
import type { MyActivity } from "../../interface/activityAttendance";
import { activityTime, checklistPath, formatDayDate, HISTORY_PATH } from "../../utils/activityAttendance";
import { todayIso } from "../../utils/date";
import { ActivityBadge, ActivityProgress } from "./ActivityBadges";
import "./activity.css";

const ACTION = {
  belum_diisi: { label: "Absen Sekarang", icon: Check, className: "btn-dark" },
  sebagian: { label: "Lanjutkan Absen", icon: Check, className: "activity-btn-soft" },
  selesai: { label: "Lihat / Ubah", icon: Pencil, className: "btn-outline-secondary" },
};

function TodayCard({ activity }: { activity: MyActivity }) {
  const { label, icon: Icon, className } = ACTION[activity.progress_status];
  const done = activity.progress_status === "selesai";
  return (
    <li className="activity-today__card">
      <div className="d-flex align-items-center gap-3">
        <span className="activity-tile" aria-hidden="true"><Calendar size={20} /></span>
        <div>
          <h3>{activity.name}</h3>
          <p>{activityTime(activity)} · {activity.class_name} · {activity.total_students} siswa</p>
        </div>
      </div>
      {activity.is_holiday_activity && (
        <div><ActivityBadge icon={Calendar} className={STATUS_BADGE_CLASS.izin}>Kegiatan Khusus Hari Libur</ActivityBadge></div>
      )}
      <div className={`activity-today__progress${done ? " is-done" : ""}`}>
        {done && <Check size={14} aria-hidden="true" />} {activity.filled_count}/{activity.total_students} terisi{done && " · selesai"}
        <ActivityProgress filled={activity.filled_count} total={activity.total_students} />
      </div>
      <Link to={checklistPath(activity.school_activity_id, activity.class_id)} className={`btn activity-today__action ${className}`}>
        <Icon size={18} aria-hidden="true" /> {label}
      </Link>
    </li>
  );
}

/** Kegiatan sekolah hari ini di kelas perwalian. */
export function TodayActivities() {
  const { data, error, retry } = useTodayActivities();
  const empty = data?.activities.length === 0;
  return (
    <section className="activity-today" aria-labelledby="kegiatan-hari-ini">
      <div className="activity-today__head">
        <div>
          <h2 id="kegiatan-hari-ini">Kegiatan Sekolah Hari Ini</h2>
          <p>{formatDayDate(todayIso())}</p>
        </div>
        <Link to={HISTORY_PATH} className="btn btn-outline-secondary activity-small-btn">
          {empty ? "Buka Riwayat Kegiatan Kelas" : "Riwayat Kegiatan Kelas"} <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {error ? (
        <StateBox kind="error" text={error} onRetry={retry} />
      ) : !data ? (
        <StateBox kind="loading" />
      ) : empty ? (
        <div className="activity-empty">
          <strong>Tidak ada kegiatan sekolah hari ini</strong>
          <p>Absensi kegiatan sebelumnya tetap bisa dibuka dari riwayat.</p>
        </div>
      ) : (
        <ul className="activity-today__grid">
          {data.activities.map((activity) => (
            <TodayCard key={`${activity.school_activity_id}/${activity.class_id}`} activity={activity} />
          ))}
        </ul>
      )}
    </section>
  );
}
