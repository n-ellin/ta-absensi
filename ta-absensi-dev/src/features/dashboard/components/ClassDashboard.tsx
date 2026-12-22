import {
  BookOpen,
  Check,
  ClipboardCheck,
  Clock,
  FileText,
  Flag,
  GraduationCap,
} from "lucide-react";
import { activities, requests, teaching } from "../data";
import type { DashboardState } from "../types";
import { Badge, Destination, Empty, Panel, Skeleton } from "./Widgets";
import { QuickQR, Schedule } from "./Schedule";

export function TeacherDashboard({ state }: { state: DashboardState }) {
  const pending =
    state.holiday || state.empty || state.mode === "complete"
      ? []
      : [teaching[2], teaching[1]];
  return (
    <>
      <div className="db-split db-teaching">
        <Panel
          state={state}
          id="journal"
          icon={BookOpen}
          tone="amber"
          title="Jurnal Belum Diisi"
          extra={
            pending.length > 0 && <Badge tone="amber">{pending.length}</Badge>
          }
        >
          {pending.length === 0 ? (
            <Empty icon={Check}>Semua jurnal hari ini sudah terisi</Empty>
          ) : (
            pending.map((l) => (
              <div className="db-line" key={l.time}>
                <div>
                  <strong>{l.subject}</strong>{" "}
                  {l.status === "Guru Pengganti" && (
                    <Badge tone="blue">{l.status}</Badge>
                  )}
                  <small>
                    {l.time} · {l.detail.split(" · ")[0]}
                  </small>
                </div>
                <Destination
                  className="db-action"
                  label={"Isi Jurnal: " + l.subject}
                  description={`Pengisian jurnal mengajar untuk ${l.subject} (${l.time}).`}
                >
                  Isi Jurnal
                </Destination>
              </div>
            ))
          )}
        </Panel>
        <QuickQR scan />
      </div>
      <Schedule state={state} kind="teacher" />
    </>
  );
}

export function StudentDashboard({
  state,
  core,
}: {
  state: DashboardState;
  core: boolean;
}) {
  return (
    <>
      {core &&
        state.className &&
        !state.holiday &&
        !state.empty &&
        state.mode !== "no-qr" &&
        (state.loading ? (
          <div className="db-card">
            <Skeleton label="QR" />
          </div>
        ) : (
          <QuickQR />
        ))}
      <div className="db-split">
        <Schedule state={state} kind="student" />
        <Panel
          state={state}
          id="requests"
          title="Status Izin/Sakit Sekelas"
          icon={FileText}
        >
          {!state.className ? (
            <Empty icon={GraduationCap}>
              Anda belum tergabung di kelas mana pun
            </Empty>
          ) : state.holiday || state.empty ? (
            <Empty icon={FileText}>
              Belum ada pengajuan izin/sakit hari ini
            </Empty>
          ) : (
            requests.map(([name, type, status]) => (
              <div className="db-line" key={name}>
                <div>
                  {name}
                  <small>{type}</small>
                </div>
                <Badge tone={status === "Draft" ? "amber" : "green"}>
                  {status}
                </Badge>
              </div>
            ))
          )}
        </Panel>
      </div>
    </>
  );
}

export function HomeroomDashboard({ state }: { state: DashboardState }) {
  if (!state.className)
    return (
      <section className="db-card">
        <Empty icon={GraduationCap}>
          Anda belum ditugaskan sebagai wali kelas
          <small>Penugasan kelas dilakukan oleh Admin.</small>
        </Empty>
      </section>
    );
  const events = state.empty
    ? []
    : state.holiday
      ? [
          {
            name: "Upacara Peringatan Hari Besar",
            time: "07.00–08.00",
            filled: 0,
          },
        ]
      : activities;
  const review = state.empty ? [] : requests.slice(0, 2);
  return (
    <>
      <div className="db-split db-homeroom">
        <Panel
          state={state}
          id="review"
          title="Perlu Ditinjau"
          icon={ClipboardCheck}
          tone="amber"
          extra={
            review.length > 0 && <Badge tone="amber">{review.length}</Badge>
          }
        >
          {review.length === 0 ? (
            <Empty icon={Check}>Tidak ada pengajuan yang perlu ditinjau</Empty>
          ) : (
            review.map(([name, type]) => (
              <div className="db-line" key={name}>
                <div>
                  {name}
                  <small>
                    {type} · {state.className}
                  </small>
                </div>
                <Destination
                  className="db-action"
                  label={"Tinjau Izin: " + name}
                  description={`Meninjau pengajuan ${type} dari ${name} (${state.className}).`}
                >
                  Tinjau
                </Destination>
              </div>
            ))
          )}
        </Panel>
        <Panel
          state={state}
          id="events"
          title="Kegiatan Sekolah"
          icon={Flag}
          tone="blue"
          extra={<small className="db-end">{state.date}</small>}
        >
          {!events.length ? (
            <Empty icon={Flag}>Tidak ada kegiatan sekolah hari ini</Empty>
          ) : (
            events.map((e) => (
              <article className="db-event" key={e.name}>
                <div>
                  <strong>{e.name}</strong>
                  <small>
                    <Clock size={13} /> {e.time} · {state.className}
                  </small>
                </div>
                <div>
                  <small>
                    {e.filled}/30 {e.filled === 30 ? "selesai" : "terisi"}
                  </small>
                  <progress
                    value={e.filled}
                    max={30}
                    aria-label={"Absensi " + e.name}
                  />
                </div>
                <Destination
                  className="db-action"
                  to="/kegiatan-sekolah"
                  label={e.name}
                  description={`Absensi kegiatan ${e.name} untuk kelas ${state.className} (${e.time}).`}
                >
                  {e.filled === 30
                    ? "Lihat / Ubah"
                    : e.filled
                      ? "Lanjutkan Absen"
                      : "Absen Sekarang"}
                </Destination>
              </article>
            ))
          )}
        </Panel>
      </div>
      <Schedule state={state} kind="homeroom" />
    </>
  );
}
