# 00 · Peta Figma → FE

**Status: LENGKAP.** Sumber Figma: `localfig` (file terbuka "TA XII"). Item ambigu ada di bagian E.

## A. Ringkasan

- File `Dtsme9pWoRtB9xDD2HPEUA`. Page: `website` (0:1), `mobile` (1:2), `dekstop` (1:3).
- Section: **14**, sesuai harapan. Subsection: **95**, bukan 98 (14 × 7).
- Beda dari 14 × 7: **02 = 1**, **04 = 8**, **14 = 9**. Section lain = 7.
- Section 01 dibagi per alur. Section lain dibagi per role, ditambah grup mobile/dialog/multi-role di 03, 04, 14.
- Satu subsection berisi banyak frame state, bukan satu layar.
- Semua node grup, nama, dan ukuran di bagian B sudah dicocokkan ke Figma lewat `localfig`.

| Section | Node ID | Subsection |
|---|---|---|
| 01 | 3223:77085 | 7 |
| 02 | 3223:68245 | 1 |
| 03 | 3223:85080 | 7 |
| 04 | 3223:137487 | 8 |
| 05 | 3223:162010 | 7 |
| 06 | 3223:221655 | 7 |
| 07 | 3223:262844 | 7 |
| 08 | 3223:284672 | 7 |
| 09 | 3223:313111 | 7 |
| 10 | 3223:366553 | 7 |
| 11 | 3223:373744 | 7 |
| 12 | 3223:383480 | 7 |
| 13 | 3223:404552 | 7 |
| 14 | 3223:410997 | 9 |

Isi lain di page `website` (bukan epic, tidak masuk hitungan):

| Node ID | Nama | Isi |
|---|---|---|
| 3223:55296 | 00 · Landing Page | 2 layar, 2 modal unduh APK, 1 set tombol |
| 3223:420790 | 03 · Role-Based Prototype | 7 alur per role |
| 3223:109125 | state & pesan validasi (desktop) | 33 frame state untuk Epic 03 (E3-142 … E3-174) |
| 3343:113242 | 10 · Sidebar POV per Role | Komponen sidebar |
| 3343:114728 | 11 · Header POV per Role | Komponen topbar desktop dan mobile |
| 1769:24391 | component | Design system: tombol, input, badge, tabel, modal, toast, ikon |
| 371:615, 371:616, 427:1223, 773:5675, 1058:1649, 2907:74392 | icon, color pallete, component, flow, logo, sidebar | Aset pendukung |

## B. Peta

95 baris. Kolom ukuran: lebar×tinggi (jumlah frame); teks dan elemen lepas tidak dihitung.

| ID | Section | Subsection | Node ID | Frame size | Route | Entry file |
|---|---|---|---|---|---|---|
| 01.1 | Authentication & Account | Login | 3223:77086 | 390×844 (11), 1440×1024 (11) | `/login` | `src/features/auth/pages/LoginPage.tsx` |
| 01.2 | Authentication & Account | Registrasi - Form | 3223:77996 | 1440×1024–1071 (8), 390×844–1098 (5) | `/register` | `src/features/auth/pages/RegisterPage.tsx` |
| 01.3 | Authentication & Account | Registrasi - Lengkapi Data (Google) | 3223:78913 | 1440×1024 (10), 390×844 (6) | `/register/google` | `src/features/auth/pages/CompleteGoogleRegisterPage.tsx` |
| 01.4 | Authentication & Account | Lupa Kata Sandi (Step 1 Surel → Step 2 Verifikasi → Step 3 Sandi Baru) | 3223:79467 | 1440×1024 (27), 390×844 (19) | `/forgot-password`, `/forgot-password/verify`, `/forgot-password/new-password` | `src/features/password/pages/{ForgotPasswordPage,VerifyOtpPage,ResetPasswordPage}.tsx` |
| 01.5 | Authentication & Account | Ganti Kata Sandi | 3223:82377 | 1440×1060 (11), 390×844 (6) | `/change-password`, `/change-password/verify`, `/change-password/new-password` | `src/features/password/pages/{ForgotPasswordPage,VerifyOtpPage,ResetPasswordPage}.tsx` |
| 01.6 | Authentication & Account | Logout & Sesi Berakhir | 3223:83504 | 1440×1024–1060 (7), 390×844–1187 (4) | (shell, semua route login) | `src/components/layout/MainLayout.tsx` |
| 01.7 | Authentication & Account | Navigasi Gabungan & Badge Role | 3223:85021 | 1440×1024 (1) | (shell, semua route login) | `src/components/layout/MainLayout.tsx` |
| 02.1 | User & Role Management | admin | 3223:68246 | 1440×1024–1795 (64) | `/manajemen-akun`, `/manajemen-akun/tambah`, `/manajemen-akun/:id`, `/manajemen-akun/:id/ubah` | `src/features/accounts/pages/{AccountList,AccountForm,AccountDetail}.tsx` |
| 03.1 | Master Data Management | admin | 3223:85081 | 1440×1024–1305 (56), 1430×1118 (1) | `/data-master/{siswa,guru,kelas,mata-pelajaran,tahun-ajaran}` | `src/features/master-data/pages/{Siswa,Guru,Kelas,Mapel,TahunAjaran}.tsx` |
| 03.2 | Master Data Management | waka kesiswaan | 3223:95243 | 1440×1024–1299 (11) | `/data-master/siswa`, `/data-master/kelas` | `src/features/master-data/pages/{Siswa,Kelas}.tsx` |
| 03.3 | Master Data Management | wali kelas | 3223:98254 | 1440×1060–1274 (3) | `/kelas-saya/siswa`, `/kelas` | `src/features/master-data/pages/Kelas.tsx`, `src/features/homeroom/views/Classroom.tsx` |
| 03.4 | Master Data Management | guru mata pelajaran | 3223:98926 | 1440×1024–1060 (4) | `/kelas-diajar`, `/mata-pelajaran` | `src/features/master-data/pages/{Kelas,Mapel}.tsx` |
| 03.5 | Master Data Management | siswa inti dan siswa | 3223:99381 | 1440×1060–1096 (2) | `/kelas` | `src/features/homeroom/views/Classroom.tsx` |
| 03.6 | Master Data Management | waka kurikulum | 3223:99601 | 1440×1024–1305 (49), 1430×1118 (1) | `/data-master/{siswa,guru,kelas,mata-pelajaran,tahun-ajaran}` | `src/features/master-data/pages/{Siswa,Guru,Kelas,Mapel,TahunAjaran}.tsx` |
| 03.7 | Master Data Management | mobile 375 - lihat saja | 3223:108887 | 390×844 (13) | `/kelas-saya/siswa`, `/kelas`, `/kelas-diajar`, `/mata-pelajaran` | `src/features/master-data/pages/{Kelas,Mapel}.tsx`, `src/features/homeroom/views/Classroom.tsx` |
| 04.1 | Schedule Management | admin | 3223:137488 | 1440×1024–1214 (54), 176×110 (1) | `/jadwal/daftar`, `/jadwal/daftar/import`, `/jadwal/pola-mingguan`, `/jadwal/hari-libur`, `/kegiatan-sekolah` | `src/features/schedule/pages/{ScheduleListPage,WeeklyPatternPage,HolidayPage,SchoolActivityPage}.tsx`, `src/features/schedule-import/pages/ImportSchedulePage.tsx` |
| 04.2 | Schedule Management | Guru mapel | 3223:152262 | 1440×1194 (6) | `/jadwal-mengajar` | `src/features/schedule/pages/TeachingSchedulePage.tsx` |
| 04.3 | Schedule Management | Wali kelas | 3223:152941 | 1440×1194 (3) | `/jadwal-kelas` | `src/features/schedule/pages/TeachingSchedulePage.tsx` |
| 04.4 | Schedule Management | siswa inti dan siswa | 3223:153252 | 1440×1194 (2) | `/jadwal-kelas` | `src/features/schedule/pages/TeachingSchedulePage.tsx` |
| 04.5 | Schedule Management | waka kurikulum | 3223:153435 | 1440×1194–1208 (22) | `/jadwal/daftar`, `/jadwal/pola-mingguan`, `/jadwal/hari-libur`, `/kegiatan-sekolah` | `src/features/schedule/pages/{ScheduleListPage,WeeklyPatternPage,HolidayPage,SchoolActivityPage}.tsx` |
| 04.6 | Schedule Management | Lihat Jadwal - Mobile | 3223:159605 | 390×844 (15) | `/jadwal-mengajar`, `/jadwal-kelas` | `src/features/schedule/pages/TeachingSchedulePage.tsx` |
| 04.7 | Schedule Management | Waka Kesiswaan - lihat saja | 3223:160222 | 1440×1194 (3) | `/jadwal/daftar`, `/jadwal/hari-libur`, `/kegiatan-sekolah` | `src/features/schedule/pages/{ScheduleListPage,HolidayPage,SchoolActivityPage}.tsx` |
| 04.8 | Schedule Management | Admin - dialog | 3223:160482 | 1440×1194–1204 (14) | `/jadwal/daftar`, `/jadwal/pola-mingguan`, `/jadwal/hari-libur`, `/kegiatan-sekolah` | `src/features/schedule/pages/{ScheduleListPage,WeeklyPatternPage,HolidayPage,SchoolActivityPage}.tsx` |
| 05.1 | Student Attendance | admin | 3223:162011 | 1440×1060–1200 (16) | `/absensi-siswa`, `/permission-letters`, `/attendance/recap` | `src/features/student-attendance/pages/{AttendanceListPage,PermissionLetterPage,AttendanceRecapPage}.tsx` |
| 05.2 | Student Attendance | waka kesiswaan | 3223:165841 | 1440×1060–1200 (13) | `/absensi-siswa`, `/permission-letters`, `/attendance/recap` | `src/features/student-attendance/pages/{AttendanceListPage,PermissionLetterPage,AttendanceRecapPage}.tsx` |
| 05.3 | Student Attendance | guru mata pelajaran | 3223:168422 | 1440×1060–1200 (24), 390×844–1526 (22) | `/attendance/checklist/:scheduleId`, `/absensi-kelas`, `/permission-letters`, `/attendance/recap` | `src/features/student-attendance/pages/{AttendanceChecklistPage,AttendanceListPage,PermissionLetterPage,AttendanceRecapPage}.tsx` |
| 05.4 | Student Attendance | siswa inti | 3223:175469 | 390×844–1195 (24), 1440×1060–1200 (23) | `/izin-sakit`, `/unggah-surat`, `/riwayat-absensi`, `/leave-requests/status` | `src/features/student-attendance/pages/{LeaveRequestSubmitPage,PermissionLetterPage,MyAttendancePage,LeaveRequestStatusPage}.tsx` |
| 05.5 | Student Attendance | siswa | 3223:179414 | 390×844–1195 (20), 1440×1060 (19) | `/izin-sakit`, `/riwayat-absensi`, `/leave-requests/status` | `src/features/student-attendance/pages/{LeaveRequestSubmitPage,MyAttendancePage,LeaveRequestStatusPage}.tsx` |
| 05.6 | Student Attendance | waka kurikulum | 3223:182363 | 1440×1060–1200 (16) | `/absensi-siswa`, `/permission-letters`, `/attendance/recap` | `src/features/student-attendance/pages/{AttendanceListPage,PermissionLetterPage,AttendanceRecapPage}.tsx` |
| 05.7 | Student Attendance | wali kelas | 3223:186193 | 1440×1060–1352 (30), 390×844–1552 (28) | `/attendance/checklist/:scheduleId`, `/absensi-kelas`, `/tinjau-izin`, `/permission-letters`, `/attendance/recap` | `src/features/student-attendance/pages/{AttendanceChecklistPage,AttendanceListPage,LeaveRequestReviewPage,PermissionLetterPage,AttendanceRecapPage}.tsx` |
| 06.1 | Teacher Attendance & QR | admin | 3223:221656 | 1440×1060–1068 (26) | `/kehadiran-guru` | `src/features/teacher-attendance/pages/AdminAttendancePage.tsx` |
| 06.2 | Teacher Attendance & QR | waka kesiswaan | 3223:233150 | 1440×1060 (1) | `/kehadiran-guru` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 06.3 | Teacher Attendance & QR | guru mata pelajaran | 3223:233190 | 390×844 (32), 1440×1114 (12) | `/kehadiran`, `/kehadiran-guru/kode-cadangan`, `/kehadiran-guru/riwayat` | `src/features/teacher-attendance/pages/{ScanPage,BackupCodePage,HistoryPage}.tsx` |
| 06.4 | Teacher Attendance & QR | siswa inti | 3223:238716 | 390×844 (14), 1440×1060 (14) | `/generate-qr` | `src/features/teacher-attendance/pages/ConfirmPage.tsx` |
| 06.5 | Teacher Attendance & QR | siswa | 3223:240075 | 390×844 (1), 1440×1060 (1) | `/kehadiran-guru` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 06.6 | Teacher Attendance & QR | waka kurikulum | 3223:240143 | 1440×1060–1068 (26) | `/kehadiran-guru` | `src/features/teacher-attendance/pages/AdminAttendancePage.tsx` |
| 06.7 | Teacher Attendance & QR | wali kelas | 3223:251637 | 390×844 (14), 1440×1060 (14) | `/generate-qr` | `src/features/teacher-attendance/pages/ConfirmPage.tsx` |
| 07.1 | Teaching Journal | admin | 3223:262845 | 1440×1108–1114 (18) | `/kelola-jurnal`, `/rekap-jurnal` | `src/features/reporting/Journals.tsx` |
| 07.2 | Teaching Journal | waka kesiswaan | 3223:268331 | 1440×1060 (1) | `/jurnal-mengajar` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 07.3 | Teaching Journal | guru mata pelajaran | 3223:268372 | 390×844–963 (26), 1440×1060 (24) | `/jurnal-mengajar` | `src/features/reporting/Journals.tsx` |
| 07.4 | Teaching Journal | siswa inti | 3223:276853 | 390×844 (1), 1440×1060 (1) | `/jurnal-mengajar` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 07.5 | Teaching Journal | siswa | 3223:276920 | 390×844 (1), 1440×1060 (1) | `/jurnal-mengajar` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 07.6 | Teaching Journal | waka kurikulum | 3223:276987 | 1440×1060 (9) | `/rekap-jurnal` | `src/features/reporting/Journals.tsx` |
| 07.7 | Teaching Journal | wali kelas | 3223:278888 | 390×844 (1), 1440×1060 (1) | `/jurnal-mengajar` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 08.1 | School Activity Attendance | admin | 3223:284673 | 1440×1060–1221 (19) | `/kegiatan-sekolah` | `src/features/schedule/pages/SchoolActivityPage.tsx` |
| 08.2 | School Activity Attendance | waka kesiswaan | 3223:293587 | 1440×1060–1221 (10) | `/kegiatan-sekolah` | `src/features/schedule/pages/SchoolActivityPage.tsx` |
| 08.3 | School Activity Attendance | guru mata pelajaran | 3223:296972 | 390×844 (1), 1440×1060 (1) | `/kegiatan-sekolah` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 08.4 | School Activity Attendance | siswa inti | 3223:297039 | 390×844 (1), 1440×1060 (1) | `/kegiatan-sekolah` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 08.5 | School Activity Attendance | siswa | 3223:297106 | 390×844 (1), 1440×1060 (1) | `/kegiatan-sekolah` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 08.6 | School Activity Attendance | waka kurikulum | 3223:297173 | 1440×1060–1221 (19) | `/kegiatan-sekolah` | `src/features/schedule/pages/SchoolActivityPage.tsx` |
| 08.7 | School Activity Attendance | wali kelas | 3223:306088 | 390×844–2101 (20), 1440×1060 (20) | `/kegiatan-sekolah`, `/dashboard` (kartu kegiatan, mobile) | `src/features/schedule/pages/SchoolActivityPage.tsx`, `src/features/dashboard/pages/DashboardPage.tsx` |
| 09.1 | Homeroom Management | waka kesiswaan | 3223:313112 | 1440×1114 (4) | `/manajemen-wali-kelas` | `src/features/homeroom/views/Management.tsx` |
| 09.2 | Homeroom Management | guru mata pelajaran | 3223:313679 | 390×844 (1), 1440×1060 (1) | `/kelas` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 09.3 | Homeroom Management | siswa inti | 3223:313746 | 390×844 (6), 1440×1196 (5) | `/kelas` | `src/features/homeroom/views/Classroom.tsx` |
| 09.4 | Homeroom Management | siswa | 3223:314639 | 390×844 (7), 1440×1096–1196 (6) | `/kelas` | `src/features/homeroom/views/Classroom.tsx` |
| 09.5 | Homeroom Management | waka kurikulum | 3223:315604 | 1440×1114 (4) | `/manajemen-wali-kelas` | `src/features/homeroom/views/Management.tsx` |
| 09.6 | Homeroom Management | wali kelas | 3223:316167 | 1440×1060–1196 (27), 390×844–1134 (26) | `/kelas` | `src/features/homeroom/views/Classroom.tsx` |
| 09.7 | Homeroom Management | admin | 3223:321887 | 1440×1114 (19) | `/manajemen-wali-kelas` | `src/features/homeroom/views/Management.tsx` |
| 10.1 | Academic Year Migration | admin | 3223:366554 | 1440×1024–1060 (7) | `/riwayat-migrasi` | `src/features/migration/HistorySection.tsx`, `src/features/migration/routes.tsx` |
| 10.2 | Academic Year Migration | waka kesiswaan | 3223:367019 | 1440×1024 (1) | `/migrasi-tahun-ajaran` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 10.3 | Academic Year Migration | guru mata pelajaran | 3223:367027 | 1440×1024 (1) | `/migrasi-tahun-ajaran` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 10.4 | Academic Year Migration | siswa inti | 3223:367035 | 1440×1024 (1) | `/migrasi-tahun-ajaran` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 10.5 | Academic Year Migration | siswa | 3223:367043 | 1440×1024 (1) | `/migrasi-tahun-ajaran` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 10.6 | Academic Year Migration | waka kurikulum | 3223:367051 | 1440×1060–1190 (32) | `/migrasi-tahun-ajaran` | `src/features/migration/MigrationPage.tsx` |
| 10.7 | Academic Year Migration | wali kelas | 3223:369326 | 1440×1024 (1) | `/migrasi-tahun-ajaran` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 11.1 | Attendance & Journal Reporting | admin | 3223:373745 | 1440×1060–1275 (23) | `/rekap-terpadu` | `src/features/reporting/Reports.tsx` |
| 11.2 | Attendance & Journal Reporting | waka kesiswaan | 3223:376188 | 1440×1060–1153 (12) | `/rekap-terpadu` | `src/features/reporting/Reports.tsx` |
| 11.3 | Attendance & Journal Reporting | guru mata pelajaran | 3223:377244 | 390×844–1361 (21), 1440×1060–1153 (13) | `/rekap` | `src/features/reporting/Reports.tsx` |
| 11.4 | Attendance & Journal Reporting | siswa inti | 3223:379953 | 390×844 (1), 1440×1060 (1) | `/rekap-terpadu` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 11.5 | Attendance & Journal Reporting | siswa | 3223:380017 | 390×844 (1), 1440×1060 (1) | `/rekap-terpadu` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 11.6 | Attendance & Journal Reporting | waka kurikulum | 3223:380081 | 1440×1060–1153 (16) | `/rekap-terpadu` | `src/features/reporting/Reports.tsx` |
| 11.7 | Attendance & Journal Reporting | wali kelas | 3223:381521 | 390×844–1223 (14), 1440×1060–1153 (14) | `/rekap-kelas` | `src/features/reporting/Reports.tsx` |
| 12.1 | Notification | admin | 3223:383481 | 1440×1060 (13), 390×844 (1), 760×1162 (1), 900×156 (1), 980×716 (1) | (lonceng di shell), `/notifikasi` | `src/features/notifications/components/NotificationBell.tsx`, `src/features/notifications/views/NotificationsView.tsx` |
| 12.2 | Notification | waka kesiswaan | 3223:385032 | 1440×1060 (5) | (lonceng di shell), `/notifikasi` | `src/features/notifications/components/NotificationBell.tsx`, `src/features/notifications/views/NotificationsView.tsx` |
| 12.3 | Notification | guru mata pelajaran | 3223:385585 | 1440×1024–1060 (14), 390×844–1039 (12) | (lonceng di shell), `/notifikasi` | `src/features/notifications/components/NotificationBell.tsx`, `src/features/notifications/views/NotificationsView.tsx` |
| 12.4 | Notification | siswa inti | 3223:387550 | 1440×1060 (5), 390×844–984 (4) | (lonceng di shell), `/notifikasi` | `src/features/notifications/components/NotificationBell.tsx`, `src/features/notifications/views/NotificationsView.tsx` |
| 12.5 | Notification | siswa | 3223:388656 | 1440×1060 (5), 390×844–948 (4) | (lonceng di shell), `/notifikasi` | `src/features/notifications/components/NotificationBell.tsx`, `src/features/notifications/views/NotificationsView.tsx` |
| 12.6 | Notification | waka kurikulum | 3223:389762 | 1440×1060 (5) | (lonceng di shell), `/notifikasi` | `src/features/notifications/components/NotificationBell.tsx`, `src/features/notifications/views/NotificationsView.tsx` |
| 12.7 | Notification | wali kelas | 3223:390399 | 1440×1060 (6), 390×844–1063 (5) | (lonceng di shell), `/notifikasi` | `src/features/notifications/components/NotificationBell.tsx`, `src/features/notifications/views/NotificationsView.tsx` |
| 13.1 | Activity Log | admin | 3223:404553 | 1440×1060 (21) | `/log-aktivitas` | `src/features/activity-log/pages/ActivityLogPage.tsx` |
| 13.2 | Activity Log | waka kesiswaan | 3223:410649 | 1440×1060 (1) | `/log-aktivitas` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 13.3 | Activity Log | guru mata pelajaran | 3223:410689 | 390×844 (1), 1440×1060 (1) | `/log-aktivitas` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 13.4 | Activity Log | siswa inti | 3223:410756 | 390×844 (1), 1440×1060 (1) | `/log-aktivitas` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 13.5 | Activity Log | siswa | 3223:410823 | 390×844 (1), 1440×1060 (1) | `/log-aktivitas` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 13.6 | Activity Log | waka kurikulum | 3223:410890 | 1440×1060 (1) | `/log-aktivitas` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 13.7 | Activity Log | wali kelas | 3223:410930 | 390×844 (1), 1440×1060 (1) | `/log-aktivitas` (akses ditolak) | `src/core/routes/RoleGuard.tsx` |
| 14.1 | Dashboard | admin | 3223:410998 | 1440×1024 (5) | `/dashboard` | `src/features/dashboard/pages/DashboardPage.tsx` |
| 14.2 | Dashboard | waka kesiswaan | 3223:411964 | 1440×1024 (3) | `/dashboard` | `src/features/dashboard/pages/DashboardPage.tsx` |
| 14.3 | Dashboard | guru mata pelajaran | 3223:412333 | 1440×1024–1129 (6) | `/dashboard` | `src/features/dashboard/pages/DashboardPage.tsx` |
| 14.4 | Dashboard | siswa inti | 3223:413145 | 1440×1024 (4) | `/dashboard` | `src/features/dashboard/pages/DashboardPage.tsx` |
| 14.5 | Dashboard | siswa | 3223:413774 | 1440×1024 (6) | `/dashboard` | `src/features/dashboard/pages/DashboardPage.tsx` |
| 14.6 | Dashboard | waka kurikulum | 3223:414505 | 1440×1024 (3) | `/dashboard` | `src/features/dashboard/pages/DashboardPage.tsx` |
| 14.7 | Dashboard | wali kelas | 3223:415015 | 1440×1024–1182 (6) | `/dashboard` | `src/features/dashboard/pages/DashboardPage.tsx` |
| 14.8 | Dashboard | mobile | 3223:416029 | 390×844–2012 (21) | `/dashboard` | `src/features/dashboard/pages/DashboardPage.tsx` |
| 14.9 | Dashboard | multi-role | 3223:418764 | 1440×1106–2066 (4), 390×1437–3317 (2) | `/dashboard` | `src/features/dashboard/pages/DashboardPage.tsx` |

Route dan entry file dicocokkan dari router dan nama frame, bukan dari tampilan halaman.

## C. Token

Dari `figma_tokens` (style lokal). Frame layar yang dicek (3223:68288 dan 3223:82378) **tidak terikat** ke style atau variable; warnanya ditulis langsung. Bila berbeda, nilai di frame yang dipakai.

| Token/style | Figma value | Token in code |
|---|---|---|
| brand/primary | `#282333` | `--color-brand-primary` (sama) |
| brand/secondary | `#514857` | `--color-brand-secondary` (sama) |
| brand/tertiary | `#807583` | `--color-brand-accent` (sama) |
| Text/Text Primary | `#282333` | `--color-text-primary` (sama) |
| Text/Text Secondary | `#514857` | `--color-text-secondary` (sama) |
| Text/Text Tertiary | `#807583` | `--color-text-muted` (nilai sama, nama beda) |
| Text/Text Muted (placeholder) | `#a69da6` | `--color-text-placeholder` = `#9b91a0` (**beda**) |
| Text/Text Disabled | `#c4bdc5` | `--color-text-disabled` (sama) |
| Background/primary | `#f5efef` | `--color-bg-main` (sama) |
| Background/card | `#ffffff` | `--color-bg-card` (sama) |
| Background/soft | `#f9f5f5` | `--color-bg-soft` (sama) |
| border/default | `#d1c7d1` | `--color-border` (sama) |
| border/strong | `#b1a8b2` | `--color-border-strong` (sama) |
| border/focus | `#514857` | `--color-border-focus` (sama) |
| Status/Berhasil | `#4f7a64` | `--color-success` (sama) |
| Status/Peringatan | `#a47745` | `--color-warning` (sama) |
| Status/Gagal | `#a05252` | `--color-danger` (sama) |
| Status/Informasi | `#5c718a` | `--color-info` (sama) |
| bg-status/Success Soft | `#e8f0eb` | `--color-success-bg` (sama) |
| bg-status/Warning Soft | `#f4ede3` | `--color-warning-bg` (sama) |
| bg-status/Error Soft | `#f4e7e7` | `--color-danger-bg` (sama) |
| bg-status/Info Soft | `#e9eef2` | `--color-info-bg` (sama) |
| button/primary, Hover, Disabled | `#282333`, `#514857`, `#c4bdc5` | Warna tersedia; pemakaian di `ui/Button` belum dicek |
| button/Primary Pressed | `#1d1926` | **Tidak ada** |
| shadow/soft | `0 2px 4px rgba(0,0,0,.08)` | **Tidak ada** token shadow |
| shadow/Default | `0 4px 8px rgba(0,0,0,.12)` | **Tidak ada** |
| shadow/Medium | `0 6px 12px rgba(0,0,0,.15)` | **Tidak ada** |
| shadow/strong | `0 8px 20px rgba(0,0,0,.18)` | **Tidak ada** |
| Radius (dari 2 frame, bukan style) | 8, 10, 16, 20, pill; juga 1, 2.5, 9, 18 | `--radius-sm` 8, `--radius-md` 10, `--radius-xl` 16, `--radius-2xl` 20. `--radius-lg` 12 tidak muncul di 2 frame itu |
| Tinggi input dan tombol (3223:68288) | 40 | `--control-height` = `40px` (sama) |
| Font | Style lokal: Inter 12–28. Frame layar: **Poppins** 10–26 | `--bs-body-font-family` = Poppins (sama dengan frame) |

## D. Shared components

Dihitung dari nama layer di 14 section. Hanya `Sidebar / POV Role` yang berupa instance; sisanya frame biasa bernama sama. Padanan kode berdasarkan nama, belum dibandingkan tampilannya. Ikon, teks, dan pembungkus layout tidak dicantumkan.

| Figma component | Node ID | src/components match | Sections |
|---|---|---|---|
| Sidebar / POV Role | 3223:82379 | `layout/MainLayout.tsx` | 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14 |
| topbar | 3223:82381 | `layout/MainLayout.tsx` | 01, 03, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14 |
| breadcrumb | 3223:82382 | `layout/MainLayout.tsx` | 01, 03, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14 |
| profile | 3223:82395 | `layout/MainLayout.tsx` | 01, 03, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14 |
| bell | 3223:82388 | Tidak ada; `src/features/notifications/components/NotificationBell.tsx` | 01, 03, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14 |
| hamburger | 3223:84348 | `layout/MainLayout.tsx` | 01, 05, 06, 07, 08, 09, 11, 12, 13, 14 |
| title-block | 3223:83546 | Tidak ada | 01, 05, 06, 07, 08, 09, 10, 12, 13 |
| card/toolbar | 3223:83558 | Tidak ada | 01, 05, 06, 07, 08, 09, 12, 13 |
| Sub Nav Tabs | 3223:162044 | Tidak ada | 03, 04, 05, 06, 07, 08, 09 |
| btn/Kembali ke Beranda | 3223:165836 | `ui/Button` | 03, 05, 06, 07, 08, 09, 13 |
| input | 3223:83564 | `ui/Input` | 01, 05, 06, 07, 08, 09, 12 |
| card/x | 3223:165828 | Tidak ada; `src/core/routes/RoleGuard.tsx` (akses ditolak) | 03, 05, 06, 07, 08, 09, 13 |
| field/Rentang tanggal | 3223:83561 | `ui/DatePicker` | 01, 05, 06, 07, 08, 12 |
| card/tabel | 3223:162086 | `ui/Table` | 05, 06, 07, 08, 09, 13 |
| error | 3223:163573 | `ui/ErrorText`, `ui/Alert` atau `ui/StateBox`; tentukan saat audit | 05, 06, 07, 08, 09, 13 |
| badge/Hadir | 3223:83676 | Tidak ada | 01, 05, 06, 08, 12, 13 |
| button/Batal | 3223:316802 | `ui/Button` | 06, 07, 08, 09, 13 |
| select | 3223:313168 | `ui/select` | 06, 07, 08, 09, 13 |
| pagination | 3223:162342 | `ui/Pagination` | 05, 06, 08, 09, 13 |
| pager | 3223:313319 | `ui/Pagination` | 06, 07, 08, 09, 13 |
| overlay | 3223:83757 | `ui/Modal` | 01, 05, 10, 11, 14 |
| bottom-sheet | 3223:174243 | Tidak ada | 05, 06, 07, 08, 09 |
| toast | 3223:85017 | `ui/Toast` | 01, 06, 07, 08, 09 |
| card/state | 3223:314500 | `ui/StateBox` | 06, 07, 08, 09, 10 |
| skeleton | 3223:163714 | `ui/PageLoader` | 05, 08, 09, 10, 14 |
| Button - Notification Bell with Count Badge 3 | 3223:315435 | Tidak ada; `NotificationBell.tsx` | 02, 03, 04, 09 |
| Button | 3223:313909 | `ui/Button` | 02, 03, 04, 09 |
| Input | I3223:77148;427:1278 | `ui/Input` | 01, 02, 03, 04 |
| Footer Table: Info Count + Pagination Live Demo | 3223:313898 | `ui/Pagination` | 02, 03, 04, 09 |
| Popup menu filter | 3223:69735 | `ui/Dropdown` / `ui/select` | 02, 03, 04 |
| 3. Tabel & Paginasi (Single Card Container) | 3223:68726 | `ui/Table` | 02, 03, 04 |
| modal | 3223:83510 | `ui/Modal` | 01, 05, 07 |
| banner | 3223:223542 | `ui/Alert` | 06, 07, 08 |

## E. Unknown

Tidak ada subsection yang gagal dibaca.

| Item | Status | Tindakan |
|---|---|---|
| Page `mobile` (1:2) | Berisi desain Epic 1, 3, 4, 5, 6, 7 (mis. 3168:39211, 3250:3220). Hubungannya dengan frame mobile di `website` Unknown | Acuan peta ini page `website`; konfirmasi ke pemilik desain |
| Page `dekstop` (1:3) | 753 node lepas, termasuk 529 frame dan salinan "Epic 01" (3684:114949). Tampak seperti versi kerja lama, belum pasti | Sama seperti di atas |
| Mobile 01.7 (Navigasi Gabungan) | Tidak ada frame mobile di subsection ini | – |
| 04.1 vs 04.8 | Keduanya admin; beberapa dialog tampak tumpang tindih menurut nama | Putuskan frame acuan saat audit 04 |
| `Frame 374` (3223:152261, 176×110) di 04.1 | Bukan layar, tanpa teks; fungsi Unknown | – |
| `Ellipse 2` (3618:114951) di section 03 | Elemen lepas 100×100, bukan subsection | Abaikan |
| 12.1: frame 900×156, 760×1162, 980×716 | Bukan ukuran layar; fungsi belum diperiksa | Periksa saat audit 12 |
| 08.7: route form dan riwayat kegiatan | Figma punya layar form absensi dan riwayat terpisah; di FE hanya ada satu route `/kegiatan-sekolah` | Periksa saat audit 08 |
| 11.4, 11.5: route akses ditolak | Figma tidak menyebut URL; dipilih `/rekap-terpadu` | – |
