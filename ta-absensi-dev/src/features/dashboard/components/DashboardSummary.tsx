import { Button } from "@/components/ui/Button";
import { useEffect, useState, type CSSProperties } from "react";
import api from "@/core/api/api";
import { normalizeRoles, ROLE_LABEL } from "@/core/dummy/session";
import { dateString } from "@/features/reporting/shared";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { needsWebOnlyNotice } from "@/features/auth/utils/deviceInfo";
import { Badge, Shortcuts } from "./Widgets";
import { homeroomLinks, staffLinks, studentLinks, teacherLinks, upload } from "../data";

const labels = {
  alpha_students_today: "Siswa alpa hari ini",
  unconfirmed_teachers_today: "Guru belum konfirmasi kehadiran",
  school_activities_today: "Kegiatan sekolah hari ini",
};

interface Summary {
  active_roles: string[];
  today_holiday: { name: string } | null;
  staff_summary?: Partial<Record<keyof typeof labels, number>>;
}

interface ScheduleItem {
  id: number | string;
  subject?: { name: string };
  class?: { name: string };
  activity_name?: string | null;
  start_time?: string;
  end_time?: string;
}

interface ActivityItem {
  id: number | string;
  name?: string;
  title?: string;
  start_time?: string;
}

interface MySummary {
  hadir: number;
  sakit: number;
  izin: number;
  alpha: number;
}

export function DashboardSummary() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<Summary>();
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [mySummary, setMySummary] = useState<MySummary | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api.get<{ data: Summary }>("/dashboard/summary", { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setSummary(data.data); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  const roles = normalizeRoles(summary?.active_roles).filter(role => !needsWebOnlyNotice([role], navigator));

  useEffect(() => {
    if (!summary) return;
    const controller = new AbortController();
    const today = dateString(new Date());
    const hasPersonal = roles.some(r => r === "guru_mapel" || r === "wali_kelas" || r === "siswa" || r === "siswa_inti");
    if (hasPersonal) {
      api.get<{ data: { items?: ScheduleItem[] } | ScheduleItem[] }>("/schedules", {
        params: { date_from: today, date_to: today, limit: 5 },
        signal: controller.signal,
      }).then(({ data }) => {
        if (controller.signal.aborted) return;
        const d = data.data;
        setSchedules(Array.isArray(d) ? d : (d?.items ?? []));
      }).catch(() => {});
    }
    api.get<{ data: { items?: ActivityItem[] } | ActivityItem[] }>("/school-activities", {
      params: { date_from: today, date_to: today, limit: 5 },
      signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      const d = data.data;
      setActivities(Array.isArray(d) ? d : (d?.items ?? []));
    }).catch(() => {});
    if (roles.some(r => r === "siswa" || r === "siswa_inti")) {
      // /reports/my-summary khusus guru; ringkasan siswa ikut di daftar absensinya.
      api.get<{ data: { summary: MySummary } }>("/attendances", {
        params: { preset: "this_month", limit: 1 }, signal: controller.signal,
      })
        .then(({ data }) => { if (!controller.signal.aborted) setMySummary(data.data.summary); })
        .catch(() => {});
    }
    return () => controller.abort();
  }, [summary]);
  const links = roles.flatMap(role => {
    if (role === "admin" || role === "waka_kurikulum" || role === "waka_kesiswaan") return staffLinks[role];
    if (role === "wali_kelas") return homeroomLinks;
    if (role === "guru_mapel") return teacherLinks;
    return role === "siswa_inti" ? [...studentLinks, upload] : studentLinks;
  });
  return <section className="db db-stack">
    <header className="db-welcome"><div><h1>Selamat datang, {user?.name}</h1>
      {roles.map(role => <Badge key={role}>{ROLE_LABEL[role]}</Badge>)}
    </div></header>
    {failed ? <div role="alert">Gagal memuat ringkasan. <Button variant="custom" onClick={() => {
      setFailed(false);
      setAttempt(value => value + 1);
    }}>Coba lagi</Button></div> : !summary && <p role="status">Memuat ringkasan…</p>}
    {summary?.today_holiday && <div className="db-holiday db-blue">Hari libur: {summary.today_holiday.name}</div>}
    {summary && !roles.length && <p>Akun belum memiliki peran. Hubungi admin sekolah.</p>}
    <div className="db-metrics">{(Object.keys(labels) as (keyof typeof labels)[]).map((key, index) => {
      const value = roles.some(role => role === "admin" || role.startsWith("waka_")) ? summary?.staff_summary?.[key] : undefined;
      return value != null && <section className="db-card db-metric" key={key} style={{ "--stagger-index": index } as CSSProperties}>
        <header>{labels[key]}</header><strong className="db-value">{value}</strong>
      </section>;
    })}</div>
    {mySummary && <div className="db-metrics">
      <section className="db-card db-metric"><header>Hadir bulan ini</header><strong className="db-value">{mySummary.hadir}</strong></section>
      <section className="db-card db-metric"><header>Sakit bulan ini</header><strong className="db-value">{mySummary.sakit}</strong></section>
      <section className="db-card db-metric"><header>Izin bulan ini</header><strong className="db-value">{mySummary.izin}</strong></section>
      <section className="db-card db-metric"><header>Alpa bulan ini</header><strong className="db-value">{mySummary.alpha}</strong></section>
    </div>}
    {schedules.length > 0 && <section className="db-card">
      <header>Jadwal Hari Ini</header>
      <ul className="db-list">{schedules.map(s => <li key={s.id}>{s.activity_name ?? s.subject?.name ?? "Jadwal"} {s.class ? `(${s.class.name})` : ""} {s.start_time ? `· ${s.start_time}` : ""}</li>)}</ul>
    </section>}
    {activities.length > 0 && <section className="db-card">
      <header>Kegiatan Sekolah Hari Ini</header>
      <ul className="db-list">{activities.map(a => <li key={a.id}>{a.name ?? a.title ?? "Kegiatan"}</li>)}</ul>
    </section>}
    {links.length > 0 && <Shortcuts items={[...new Map(links.map(link => [link.label, link])).values()]} staggerOffset={3} />}
  </section>;
}
