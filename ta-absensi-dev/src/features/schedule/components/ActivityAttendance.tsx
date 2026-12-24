import { ActivityRecap } from "./ActivityRecap";
import { TodayActivities } from "./activity/TodayActivities";

/** Isi tab "Absensi Kegiatan": tabel dan koreksi untuk Admin/Waka, kartu hari ini untuk wali kelas. */
export function ActivityAttendance({ staff, correct, wali }: { staff: boolean; correct: boolean; wali: boolean }) {
  return (
    <>
      {wali && <TodayActivities />}
      {staff && <ActivityRecap correct={correct} />}
    </>
  );
}
