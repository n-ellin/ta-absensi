import { BookOpen, Check, ClipboardCheck, Clock, FilePlus2, Flag, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import type { MyActivity } from "@/features/schedule/interface/activityAttendance";
import { activityTime, checklistPath, formatDayDate } from "@/features/schedule/utils/activityAttendance";
import type { Dashboard } from "../hooks/useDashboard";
import type { LeaveItem, MonthSummary } from "../types";
import { GenerateCard, ScanCard, Schedule } from "./Schedule";
import { Badge, Empty, Panel } from "./Widgets";

export function TeacherDashboard({ dashboard }: { dashboard: Dashboard }) {
  const { journals, teaching, holiday } = dashboard;
  const count = journals.data?.length ?? 0;
  return (
    <>
      <div className="db-split db-teaching">
        <Panel
          load={journals}
          icon={BookOpen}
          tone="amber"
          title="Jurnal Belum Diisi"
          extra={!holiday && count > 0 && <Badge tone="amber">{count}</Badge>}
        >
          {(rows) =>
            holiday || !rows.length ? (
              <Empty icon={Check}>Semua jurnal hari ini sudah terisi</Empty>
            ) : (
              rows.map((row) => (
                <div className="db-line" key={row.id}>
                  <div>
                    <span className="db-subject">
                      {row.subject}
                      {row.substitute && <Badge tone="blue">Guru Pengganti</Badge>}
                    </span>
                    <small>{row.detail}</small>
                  </div>
                  <Link className="db-action" to="/jurnal-mengajar" state={{ isiJurnal: row.id }} aria-label={"Isi Jurnal: " + row.subject + ", " + row.detail}>
                    Isi Jurnal
                  </Link>
                </div>
              ))
            )
          }
        </Panel>
        <ScanCard />
      </div>
      <Schedule
        load={holiday ? { ...teaching, data: teaching.data?.filter(row => row.status === "Kegiatan") } : teaching}
        title="Jadwal Mengajar Hari Ini"
        empty={holiday ? "Tidak ada jadwal mengajar pada hari ini" : "Belum ada jadwal mengajar untuk Anda"}
      />
    </>
  );
}

const LEAVE_STATUS = {
  draft: { label: "Draft", tone: "amber" },
  disetujui: { label: "Disetujui", tone: "green" },
  ditolak: { label: "Ditolak", tone: "red" },
} as const;
const MONTH: [keyof MonthSummary, string][] = [["hadir", "Hadir"], ["sakit", "Sakit"], ["izin", "Izin"], ["alpha", "Alpha"]];

export function StudentDashboard({ dashboard, core }: { dashboard: Dashboard; core: boolean }) {
  const { activeLesson, classDay, leaves, month, klass, holiday } = dashboard;
  const noClass = !klass.loading && !klass.error && !klass.data;
  return (
    <>
      {noClass && (
        <section className="db-card">
          <Empty icon={GraduationCap}>
            Anda belum tergabung di kelas manapun. Silakan tunggu wali kelas atau admin memasukkan Anda ke dalam kelas.
          </Empty>
        </section>
      )}
      <Panel
        load={month}
        title="Absensi Bulan Ini"
        icon={ClipboardCheck}
        skeletonRows={1}
      >
        {(total) => (
          <dl className="db-month">
            {MONTH.map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{total[key]}</dd>
              </div>
            ))}
          </dl>
        )}
      </Panel>
      {core && <GenerateCard load={activeLesson} />}
      <div className="db-split">
        <Schedule
          load={
            holiday
              ? {
                  ...classDay,
                  data: classDay.data?.filter(
                    (row) => row.status === "Kegiatan",
                  ),
                }
              : classDay
          }
          title="Jadwal Hari Ini"
          className={klass.data?.name}
          empty="Tidak ada jadwal pada hari ini"
          more
          max={4}
        />
        <Panel
          load={leaves}
          title="Status Izin/Sakit Sekelas"
          icon={FilePlus2}
          skeletonRows={3}
        >
          {(rows) =>
            !rows ? (
              <Empty icon={GraduationCap}>
                Anda belum tergabung di kelas manapun
              </Empty>
            ) : !rows.length ? (
              <Empty icon={FilePlus2}>
                Belum ada pengajuan izin/sakit hari ini
              </Empty>
            ) : (
              rows.map((row) => (
                <div className="db-line" key={row.id}>
                  <div>
                    {row.name}
                    <small>{row.type}</small>
                  </div>
                  <Badge tone={LEAVE_STATUS[row.status].tone}>
                    {LEAVE_STATUS[row.status].label}
                  </Badge>
                </div>
              ))
            )
          }
        </Panel>
      </div>
    </>
  );
}

const ACTION = {
  belum_diisi: { label: "Absen Sekarang", className: "db-action--dark" },
  sebagian: { label: "Lanjutkan Absen", className: "" },
  selesai: { label: "Lihat / Ubah", className: "db-action--soft" },
};

function EventItem({ event }: { event: MyActivity }) {
  const action = ACTION[event.progress_status];
  const done = event.progress_status === "selesai";
  return (
    <article className="db-event">
      <div>
        <strong>{event.name}</strong>
        <small>
          <Clock size={12} aria-hidden="true" /> {activityTime(event)} · {event.class_name}
        </small>
      </div>
      <div className={done ? "db-progress is-done" : "db-progress"}>
        <small>
          {done && <Check size={12} aria-hidden="true" />}
          {event.filled_count}/{event.total_students} {done ? "selesai" : "terisi"}
        </small>
        <progress value={event.filled_count} max={event.total_students || 1} aria-label={"Absensi " + event.name} />
      </div>
      <Link className={`db-action ${action.className}`.trim()} to={checklistPath(event.school_activity_id, event.class_id)} aria-label={`${action.label}: ${event.name}`}>
        {action.label}
      </Link>
    </article>
  );
}

const reviewRow = (row: LeaveItem, className?: string) => (
  <div className="db-line" key={row.id}>
    <div>
      {row.name}
      <small>{row.type} · {className}</small>
    </div>
    <Link className="db-action" to="/tinjau-izin" aria-label={"Tinjau pengajuan " + row.name}>Tinjau</Link>
  </div>
);

export function HomeroomDashboard({ dashboard }: { dashboard: Dashboard }) {
  const { klass, review, events, classDay, holiday, today } = dashboard;
  if (klass.data && !klass.data.id)
    return (
      <section className="db-card">
        <Empty icon={GraduationCap}>
          Anda belum ditugaskan sebagai wali kelas
          <small>Penugasan kelas dilakukan oleh Admin.</small>
        </Empty>
      </section>
    );
  const name = klass.data?.name;
  const showEvents = events.data?.length !== 0;
  return (
    <>
      <div className={showEvents ? "db-split db-homeroom" : undefined}>
        <Panel
          load={review}
          title="Perlu Ditinjau"
          icon={ClipboardCheck}
          tone="amber"
          extra={!!review.data?.length && <Badge tone="amber">{review.data.length}</Badge>}
        >
          {(rows) =>
            rows?.length
              ? rows.map((row) => reviewRow(row, name))
              : <Empty icon={Check}>Tidak ada pengajuan yang perlu ditinjau</Empty>
          }
        </Panel>
        {showEvents && (
          <Panel
            load={events}
            title="Kegiatan Sekolah"
            icon={Flag}
            tone="blue"
            extra={<small className="db-end">{formatDayDate(today)}</small>}
          >
            {(rows) => rows?.map((event) => <EventItem key={`${event.school_activity_id}/${event.class_id}`} event={event} />)}
          </Panel>
        )}
      </div>
      <Schedule
        load={holiday ? { ...classDay, data: classDay.data && [] } : classDay}
        title={"Jadwal Kelas Hari Ini" + (name ? " — " + name : "")}
        empty="Tidak ada jadwal pada hari ini"
        more
      />
    </>
  );
}
