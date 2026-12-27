import { AttendanceChecklist } from '../components/AttendanceChecklist';

/** Admin dan Waka Kurikulum mencatat pertama kali absensi yang sudah lewat 7 hari. */
export default function LateAttendancePage() {
  return <AttendanceChecklist mode="terlambat" />;
}
