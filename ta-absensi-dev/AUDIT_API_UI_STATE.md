# Audit Frontend API & UI State — E-Absensi

## Status integrasi 20 Desember 2026

Path relatif terhadap `/api/v1` kecuali health check. Status menunjukkan pemanggilan pada kode, bukan hasil uji dengan akun sekolah. Tabel lama di bawah adalah arsip.

| Fitur/Halaman | Endpoint (method + path) | Auth/Role | Status (Terhubung / Belum / Tidak ada di BE) | Catatan |
|---|---|---|---|---|
| api | `GET /api/status` | Publik | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| apiV1 | `GET /roles` | Bearer · role.assign | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Akun | `GET /users` | Bearer · account.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Akun | `GET /users/:id` | Bearer · account.view | Belum | Detail diturunkan dari daftar. |
| Akun | `POST /users` | Bearer · account.create | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Akun | `PATCH /users/:id/status` | Bearer · account.set_status | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Akun | `PUT /users/:id/roles` | Bearer · role.assign | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Akun | `PATCH /users/:id` | Bearer · account.update | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Akun | `DELETE /users/:id` | Bearer · account.delete | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Tahun ajaran | `GET /academic-years` | Bearer · academic_year.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Tahun ajaran | `GET /academic-years/:id` | Bearer · academic_year.view | Belum | Detail diturunkan dari daftar. |
| Tahun ajaran | `POST /academic-years` | Bearer · academic_year.create | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Tahun ajaran | `PATCH /academic-years/:id` | Bearer · academic_year.update | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Tahun ajaran | `DELETE /academic-years/:id` | Bearer · academic_year.delete | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Mata pelajaran | `GET /subjects` | Bearer · subject.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Mata pelajaran | `GET /subjects/:id` | Bearer · subject.view | Belum | Detail diturunkan dari daftar. |
| Mata pelajaran | `POST /subjects` | Bearer · subject.create | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Mata pelajaran | `PATCH /subjects/:id` | Bearer · subject.update | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Mata pelajaran | `DELETE /subjects/:id` | Bearer · subject.delete | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kelas dan wali kelas | `GET /classes` | Bearer · class.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kelas dan wali kelas | `GET /classes/wali-kelas` | Bearer · homeroom.view | Belum | Integrasi wali kelas belum lengkap. |
| Kelas dan wali kelas | `GET /classes/my/school-activities` | Bearer · activity_attendance.view_class | Belum | Integrasi wali kelas belum lengkap. |
| Kelas dan wali kelas | `GET /classes/my/leave-summary` | Bearer · leave_request.view_class_summary | Belum | Integrasi wali kelas belum lengkap. |
| Kelas dan wali kelas | `GET /classes/:id` | Bearer · class.view | Belum | Detail diturunkan dari daftar. |
| Kelas dan wali kelas | `GET /classes/:id/eligible-students` | Bearer · class_member.invite | Belum | Integrasi wali kelas belum lengkap. |
| Kelas dan wali kelas | `GET /classes/:id/members` | Bearer | Belum | Integrasi wali kelas belum lengkap. |
| Kelas dan wali kelas | `POST /classes` | Bearer · class.create | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kelas dan wali kelas | `POST /classes/:id/members` | Bearer · class_member.invite | Terhubung | Dipanggil di `homeroomService.ts`. |
| Kelas dan wali kelas | `POST /classes/:id/invite-student` | Bearer · class_member.invite | Belum | Integrasi wali kelas belum lengkap. |
| Kelas dan wali kelas | `PATCH /classes/:id` | Bearer · class.update | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kelas dan wali kelas | `PATCH /classes/:id/wali-kelas` | Bearer · homeroom.assign | Terhubung | Mengirim `wali_kelas_user_id` dan `updated_at`, menunggu mutasi selesai. |
| Kelas dan wali kelas | `PUT /classes/:id/siswa-inti/:position` | Bearer · siswa_inti.assign | Terhubung | Dipanggil di `homeroomService.ts`. |
| Kelas dan wali kelas | `PATCH /classes/:id/siswa-inti/:position` | Bearer · siswa_inti.assign | Belum | Integrasi wali kelas belum lengkap. |
| Kelas dan wali kelas | `DELETE /classes/:id/siswa-inti/:position` | Bearer · siswa_inti.assign | Terhubung | Dipanggil di `homeroomService.ts`. |
| Kelas dan wali kelas | `DELETE /classes/:id` | Bearer · class.delete | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Guru | `GET /teachers/candidates` | Bearer · teacher.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Guru | `GET /teachers/available-users` | Bearer · teacher.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Guru | `GET /teachers` | Bearer · teacher.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Guru | `GET /teachers/:id` | Bearer · teacher.view | Belum | Detail diturunkan dari daftar. |
| Guru | `POST /teachers` | Bearer · teacher.create | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Guru | `PATCH /teachers/:id` | Bearer · teacher.update | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Siswa | `GET /students` | Bearer · student.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Siswa | `GET /students/:id` | Bearer · student.view | Belum | Detail diturunkan dari daftar. |
| Siswa | `PATCH /students/:id` | Bearer · student.update | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Jadwal | `GET /schedules` | Bearer · schedule.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Jadwal | `DELETE /schedules/bulk-by-date` | Bearer · schedule.delete | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Jadwal | `DELETE /schedules/by-date` | Bearer · schedule.delete | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Jadwal | `GET /schedules/:id` | Bearer · schedule.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Jadwal | `PATCH /schedules/:id` | Bearer · schedule.update | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Jadwal | `DELETE /schedules/:id` | Bearer · schedule.delete | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Jadwal | `GET /schedules/:id/attendance-form` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Jadwal | `POST /schedules/:id/attendances` | Bearer · attendance.input | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Jadwal | `POST /schedules/:id/attendances/fallback` | Bearer · attendance.input_fallback | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Jadwal | `POST /schedules/:id/journal` | Bearer · journal.fill | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Jadwal | `POST /schedules/:id/journal/admin-fill` | Bearer · journal.correct | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| scheduleTemplates | `GET /schedule-templates/template` | Bearer · schedule_template.import | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| scheduleTemplates | `POST /schedule-templates/import/preview` | Bearer · schedule_template.import | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| scheduleTemplates | `POST /schedule-templates/import/confirm` | Bearer · schedule_template.import | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| scheduleTemplates | `GET /schedule-templates` | Bearer · schedule_template.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| scheduleTemplates | `GET /schedule-templates/:id` | Bearer · schedule_template.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| scheduleTemplates | `POST /schedule-templates` | Bearer · schedule_template.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| scheduleTemplates | `PATCH /schedule-templates/:id` | Bearer · schedule_template.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| scheduleTemplates | `DELETE /schedule-templates/:id` | Bearer · schedule_template.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolHolidays | `GET /school-holidays` | Bearer · school_holiday.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolHolidays | `POST /school-holidays/sync-national` | Bearer · school_holiday.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolHolidays | `POST /school-holidays/sync` | Bearer · school_holiday.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolHolidays | `POST /school-holidays` | Bearer · school_holiday.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolHolidays | `PATCH /school-holidays/:id` | Bearer · school_holiday.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolHolidays | `DELETE /school-holidays/:id` | Bearer · school_holiday.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolActivities | `GET /school-activities` | Bearer · school_activity.view | Terhubung | Dipanggil di `DashboardSummary.tsx`. |
| schoolActivities | `GET /school-activities/:id` | Bearer · school_activity.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolActivities | `POST /school-activities` | Bearer · school_activity.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolActivities | `POST /school-activities/from-schedules` | Bearer · school_activity.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolActivities | `PATCH /school-activities/:id` | Bearer · school_activity.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolActivities | `POST /school-activities/:id/revert` | Bearer · school_activity.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolActivities | `DELETE /school-activities/:id` | Bearer · school_activity.manage | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolActivities | `GET /school-activities/:id/classes/:class_id/participants` | Bearer · activity_attendance.view_participants | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| schoolActivities | `POST /school-activities/:id/classes/:class_id/attendances` | Bearer · activity_attendance.input | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Kehadiran guru | `POST /teacher-attendance/qr/generate` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kehadiran guru | `POST /teacher-attendance/confirm` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kehadiran guru | `GET /teacher-attendance/qr/active-schedule` | Bearer · teacher_attendance.generate_qr | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kehadiran guru | `POST /teacher-attendance/manual` | Bearer · teacher_attendance.correct | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kehadiran guru | `GET /teacher-attendance/export` | Bearer · teacher_attendance.export | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kehadiran guru | `GET /teacher-attendance` | Bearer · teacher_attendance.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kehadiran guru | `GET /teacher-attendance/:id` | Bearer · teacher_attendance.view | Terhubung | Detail dimuat saat drawer dibuka. |
| Kehadiran guru | `PATCH /teacher-attendance/:id/keterangan` | Bearer · teacher_attendance.annotate | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kehadiran guru | `PATCH /teacher-attendance/:id/correct` | Bearer · teacher_attendance.correct | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Kehadiran guru | `PATCH /teacher-attendance/:id/status` | Bearer · teacher_attendance.correct | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| attendances | `GET /attendances` | Bearer · attendance.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| attendances | `GET /attendances/recap` | Bearer · attendance.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| attendances | `GET /attendances/export` | Bearer · attendance.export | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| attendances | `GET /attendances/alpha-warnings` | Bearer · attendance.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| attendances | `PATCH /attendances/:id` | Bearer · attendance.edit | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| leaveRequests | `POST /leave-requests` | Bearer · leave_request.submit | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| leaveRequests | `GET /leave-requests` | Bearer · attendance.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| leaveRequests | `GET /leave-requests/class-today` | Bearer · leave_request.view_class_summary | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| leaveRequests | `PATCH /leave-requests/:id/approve` | Bearer · leave_request.review | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| leaveRequests | `PATCH /leave-requests/:id/reject` | Bearer · leave_request.review | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| permissionLetters | `POST /permission-letters` | Bearer · permission_letter.upload | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| permissionLetters | `GET /permission-letters` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| journals | `GET /journals` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| journals | `GET /journals/export` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| journals | `GET /journals/:id/pdf` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| journals | `GET /journals/:id/download` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| journals | `PATCH /journals/:id` | Bearer · journal.fill | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| journals | `PATCH /journals/:id/correct` | Bearer · journal.correct | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| activityAttendances | `GET /activity-attendances` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| activityAttendances | `GET /activity-attendances/export` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| activityAttendances | `POST /activity-attendances/correct` | Bearer · activity_attendance.correct | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| activityAttendances | `PATCH /activity-attendances/:id/correct` | Bearer · activity_attendance.correct | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Migrasi tahun ajaran | `GET /academic-year-migration/preview` | Bearer · academic_year.migrate | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Migrasi tahun ajaran | `POST /academic-year-migration/run` | Bearer · academic_year.migrate | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Migrasi tahun ajaran | `GET /academic-year-migration/history` | Bearer · academic_year.view_migration_history | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Migrasi tahun ajaran | `GET /academic-year-migration/history/:id` | Bearer · academic_year.view_migration_history | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| reports | `GET /reports/summary` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| reports | `POST /reports/export` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| reports | `GET /reports/export` | Bearer · report.export | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| reports | `GET /reports/export/:job_id` | Bearer · report.export | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| reports | `GET /reports/export/:job_id/download` | Bearer · report.export | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| reports | `GET /reports/my-summary` | Bearer · report.view_self | Terhubung | Dipanggil di `DashboardSummary.tsx`. |
| reports | `POST /reports/my-summary/export` | Bearer · report.view_self | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| reports | `GET /reports/class-summary` | Bearer · report.view_class | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| reports | `POST /reports/class-summary/export` | Bearer · report.view_class | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Notifikasi | `GET /notifications` | Bearer · notification.view | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Notifikasi | `GET /notifications/unread-count` | Bearer · notification.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Notifikasi | `PATCH /notifications/read-all` | Bearer · notification.mark_read | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Notifikasi | `PATCH /notifications/:id/read` | Bearer · notification.mark_read | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Dashboard | `GET /dashboard/summary` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| activityLogs | `GET /activity-logs` | Bearer · activity_log.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| activityLogs | `GET /activity-logs/:id` | Bearer · activity_log.view | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Autentikasi | `POST /auth/register` | Publik | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Autentikasi | `POST /auth/login` | Publik | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Autentikasi | `POST /auth/google` | Publik | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Autentikasi | `POST /auth/login/google` | Publik | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Autentikasi | `POST /auth/register/google` | Publik | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Autentikasi | `POST /auth/refresh` | Publik | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Autentikasi | `POST /auth/refresh-token` | Publik | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Autentikasi | `POST /auth/forgot-password` | Publik | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Autentikasi | `POST /auth/forgot-password/request-otp` | Publik | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Autentikasi | `POST /auth/forgot-password/resend` | Publik | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Autentikasi | `POST /auth/forgot-password/verify-otp` | Publik | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Autentikasi | `POST /auth/forgot-password/reset` | Publik | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Sesi dan sandi | `GET /auth/me` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Sesi dan sandi | `POST /auth/logout` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Sesi dan sandi | `POST /auth/logout-all` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Sesi dan sandi | `POST /auth/change-password/request` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Sesi dan sandi | `POST /auth/change-password/request-otp` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Sesi dan sandi | `POST /auth/change-password/resend` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Sesi dan sandi | `POST /auth/change-password/verify-otp` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Sesi dan sandi | `POST /auth/change-password/confirm` | Bearer | Terhubung | Pemeriksaan kode FE dan kontrak BE. |
| Sesi dan sandi | `POST /auth/change-password` | Bearer | Belum | Tidak ditemukan pemanggilan dari layar FE. |
| Sorting daftar lintas halaman | GET daftar dengan sort/order | Sesuai daftar | Tidak ada di BE | Pengurutan di repository BE. |

## Ketidaksesuaian FE vs BE

- **Endpoint dibutuhkan FE tapi tidak ada di BE.** Sorting dinamis lintas halaman belum tersedia. `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\master-data\components\common.tsx` dan `D:\TA ABSENSI\TA\e-absensi-backend\repositories\subject_repository.go`. Tambahkan parameter sort dan order jika dibutuhkan.
- **Endpoint ada di BE tapi tidak dipakai FE.** Lihat baris Belum pada tabel untuk method dan path individual. `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\core\routes\index.tsx` dan `D:\TA ABSENSI\TA\e-absensi-backend\routes\routes.go`. Template jadwal, jurnal, izin, laporan, dan log aktivitas memerlukan layar tersendiri agar pengguna dapat mengakses semua operasi.
- **Nama field dan validasi.** `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\migration\services\migrationService.ts` dan `D:\TA ABSENSI\TA\e-absensi-backend\dto\academic_year_migration.go`. Override kelas memakai old_class_id numerik dan new_class_name. Adapter dan form kini mengirim kontrak ini.
- **Response dan kode cadangan.** `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\pages\BackupCodePage.tsx` dan `D:\TA ABSENSI\TA\e-absensi-backend\services\teacher_attendance_service.go`. Validasi sesi backend memakai enam karakter. `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\pages\HistoryPage.tsx` dan `D:\TA ABSENSI\TA\e-absensi-backend\dto\teacher_attendance.go`. Kelas, mapel dan jam dibaca dari schedule, label status dipetakan dari snake_case.
- **Role dan identitas wali kelas.** `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\homeroom\services\homeroomService.ts` dan `D:\TA ABSENSI\TA\e-absensi-backend\dto\homeroom.go`. Diperbaiki: `assignTeacher` mengirim `wali_kelas_user_id` (user ID) dan `updated_at`, dan `useHomeroom` menunggu mutasi sebelum menampilkan toast sukses.
- **Dashboard personal.** `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\dashboard\components\DashboardSummary.tsx` dan `D:\TA ABSENSI\TA\e-absensi-backend\dto\dashboard.go`. Diperbaiki: `DashboardSummary` kini memuat jadwal hari ini (`/schedules`), kegiatan sekolah (`/school-activities`), dan ringkasan kehadiran pribadi (`/reports/my-summary`).
- **Export kehadiran.** `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\pages\AdminAttendancePage.tsx` dan `D:\TA ABSENSI\TA\e-absensi-backend\dto\teacher_attendance.go`. Filter hanya konfirmasi mandiri dan slot belum tercatat tidak tersedia pada export BE. Samakan dukungan filter sebelum mengekspor subset ini.

- **Manajemen akun.** `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\accounts\services\accountService.ts` dan `D:\TA ABSENSI\TA\e-absensi-backend\dto\user_admin.go`. Diperbaiki: `extractRoles` memprioritaskan `name` dibanding `label`, dan `useAccountList` memakai server-side pagination, search (debounce 300ms), serta filter tanpa batas 100 akun.

### Kontrak yang digunakan oleh perubahan FE

Respons JSON sukses dibaca dari data dalam envelope. Export mengembalikan berkas biner.

| Operasi | Query atau body | Data respons |
|---|---|---|
| Daftar master dan jadwal | page, limit | items, meta.total_pages |
| Kandidat guru | tanpa body | items dengan user_id, name, email |
| Simpan tahun | name, semester numerik, start_date, end_date, is_active | tahun tersimpan |
| Simpan kelas / mapel | kelas: name, grade_level, academic_year_id, is_active. Mapel: code, name, is_active | kelas atau mapel |
| Simpan guru / siswa | guru: user_id saat pembuatan, nip, subject_ids. Siswa: name, nisn, class_id atau unassign_class | profil tersimpan |
| PATCH master | updated_at dari data yang dibaca | konflik ditampilkan sebagai gagal simpan |
| Jadwal aktif dan QR | GET tanpa body, POST dengan schedule_id | schedule nullable dan status. Generate mengirim qr_token, backup_code, expires_at |
| Konfirmasi | salah satu qr_token atau backup_code | rekaman kehadiran |
| Riwayat dan export | date_from, date_to, status, teacher_id, class_id. Daftar menerima page, limit | items, meta, date_from/to atau XLSX |
| Koreksi / manual | status, correction_reason, confirmed_teacher_id bila pengganti. Koreksi memakai updated_at, manual memakai schedule_id | rekaman kehadiran |
| Keterangan | keterangan dan updated_at | rekaman kehadiran |
| Preview / eksekusi migrasi | preview tanpa body. Run menerima new_academic_year_name, class_name_overrides dan confirm_cooldown_override | asal/tujuan, cooldown, impact dan class_mappings pada preview. Run mengembalikan rekaman migrasi |
| Riwayat / detail migrasi | page, limit atau ID pada path | items dan meta atau rekaman tunggal dengan notes |

### File FE yang diubah pada 20 Desember 2026

- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\AUDIT_API_UI_STATE.md`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\master-data\components\common.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\master-data\data\store.ts`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\master-data\services\masterDataService.ts`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\master-data\pages\Guru.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\master-data\pages\Siswa.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\master-data\pages\Mapel.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\master-data\pages\Kelas.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\master-data\pages\TahunAjaran.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\migration\HistorySection.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\migration\MigrationPage.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\migration\PromotionForm.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\migration\services\migrationService.ts`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\components\AdminDialogs.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\services\teacherAttendanceService.ts`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\pages\AdminAttendancePage.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\pages\BackupCodePage.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\pages\ConfirmPage.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\pages\HistoryPage.tsx`
- `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev\src\features\teacher-attendance\pages\ScanPage.tsx`

## Daftar Isi

- [Status integrasi setelah implementasi (19 Desember 2026)](#status-integrasi-setelah-implementasi-19-desember-2026)
- [Daftar Kekurangan / Request untuk Backend (BE)](#perhatian--daftar-kekurangan--request-untuk-backend-be)
- [Arsip audit sebelum implementasi](#arsip-audit-sebelum-implementasi)
- [0. Ringkasan Eksekutif & Batasan Audit](#0-ringkasan-eksekutif--batasan-audit)
- [A. Frontend Feature Inventory](#a-frontend-feature-inventory)
- [B. API Requirement Matrix](#b-api-requirement-matrix)
- [C. Pagination, Search, Filter & Sorting Audit](#c-pagination-search-filter--sorting-audit)
- [D. UI State Matrix](#d-ui-state-matrix)
- [E. Backend Request List](#e-backend-request-list)

## Status integrasi setelah implementasi (19 Desember 2026)

| Fitur | Implementasi saat ini |
|---|---|
| Login | Akun dummy tetap tersedia pada mode demo development. Pencocokan akun dummy dinonaktifkan pada build produksi. |
| Lupa dan ganti sandi | Request/resend, verifikasi melalui `verify-otp`, lalu simpan melalui `reset` atau `confirm`. Token dari verifikasi disimpan di memori untuk surel dan alur yang sama. OTP backend default 8 karakter; panjang bisa diatur melalui `VITE_OTP_LENGTH`. Demo tetap 6 digit. |
| Dashboard | Sesi backend mengambil peran, hari libur, dan metrik staf dari `GET /dashboard/summary`. Jadwal dan widget personal berbasis fixture tetap tersedia pada dashboard demo. |
| Notifikasi | Sesi backend mengambil seluruh halaman dari `GET /notifications`. Badge dihitung dari item, filter dan pagination tampilan berjalan di frontend. Aksi baca memakai `PATCH /notifications/:id/read` dan `PATCH /notifications/read-all`. Demo tetap menggunakan fixture dan localStorage. |
| Manajemen Akun | Sesi backend mengambil daftar akun dari `GET /users` dan melakukan mutasi via `POST /users`, `PATCH /users/:id`, `PATCH /users/:id/status`, `PUT /users/:id/roles`, dan `DELETE /users/:id` (`accountService.ts`). Mode demo tetap menggunakan data dummy `accounts/data.ts`. |
| Master Data | Sesi backend mengambil tahun ajaran (`GET /academic-years`), mata pelajaran (`GET /subjects`), kelas (`GET /classes`), guru (`GET /teachers`, `GET /teachers/candidates`), dan siswa (`GET /students`) melalui `masterDataService.ts` dan `useMasterSync()`. Mode demo tetap menggunakan data dummy `master-data/data/store.ts`. |
| Wali Kelas | Sesi backend melakukan penugasan wali kelas (`PATCH /classes/:id/wali-kelas`), undang siswa (`POST /classes/:id/members`), dan penugasan siswa inti (`PUT/DELETE /classes/:id/siswa-inti/:position`) melalui `homeroomService.ts`. Mode demo tetap lokal. |
| Kehadiran Guru | `teacherAttendanceService.ts` menyediakan integrasi untuk `POST /teacher-attendance/qr/generate`, `GET /teacher-attendance/qr/active-schedule`, `POST /teacher-attendance/confirm`, `GET /teacher-attendance`, `GET /teacher-attendance/:id`, `PATCH /teacher-attendance/:id/keterangan`, `PATCH /teacher-attendance/:id/correct`, dan `GET /teacher-attendance/export` (terhubung di `HistoryPage.tsx` untuk sesi backend). Mode demo tetap menggunakan `teacher-attendance/data/dummy.ts`. |
| Migrasi Tahun Ajaran | `migrationService.ts` menyediakan integrasi untuk `GET /academic-year-migration/preview`, `POST /academic-year-migration/run`, `GET /academic-year-migration/history`, dan `GET /academic-year-migration/history/:id`. Mode demo tetap menggunakan `migration/data/migration.ts`. |

> [!WARNING]
> **PERHATIAN — Daftar Kekurangan / Request untuk Backend (BE)**
> Tabel di bawah ini merangkum hal-hal yang **belum tersedia atau masih kurang di backend** untuk kebutuhan UI frontend.

| Fitur / Kebutuhan UI | Method | Nama Endpoint | Request | Expected Response | Status & Keterangan (BE) |
|---|---|---|---|---|---|
| Pagination notifikasi (`total_pages`) | `GET` | `/notifications` | `page, per_page, unread_only` | `{ items[], pagination: { page, per_page, total, total_pages } }` | **PARTIAL di BE** — BE memakai `per_page` (bukan `limit`) dan **tidak mengirim `total_pages`**, sehingga FE harus menghitung `total_pages` sendiri. |
| Sorting dinamis semua tabel | `GET` | `/users`, `/academic-years`, `/subjects`, `/classes`, `/teachers`, `/students`, `/teacher-attendance`, `/academic-year-migration/history` | `sort, order` | `{ items[], meta }` terurut sesuai request | **MISSING di BE** — Tidak ada endpoint list yang menerima parameter `sort`/`order`; urutan di-hardcode di repository backend. |

Verifikasi: build produksi Vite berhasil. Kontrak dicocokkan dengan route dan DTO Go. Uji permintaan terautentikasi end-to-end masih terbuka karena pemeriksaan localhost:8080 tidak mendapat respons HTTP.

## Arsip audit sebelum implementasi

Bagian 0 sampai lampiran di bawah merekam kondisi sebelum perubahan. Untuk status terkini fitur yang sudah disentuh, gunakan tabel di atas.


> **Tanggal audit:** 19 Desember 2026
> **Lingkup frontend:** `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev`
> **Referensi backend (baca-only):** `D:\TA ABSENSI\TA\e-absensi-backend`
> **Referensi database (baca-only):** `D:\TA ABSENSI\TA\database`
> **Sifat audit:** dokumentasi saja — tidak ada source code, endpoint, atau data dummy yang diubah/dihapus.

## 0. Ringkasan Eksekutif & Batasan Audit

### Temuan utama

1. **Hanya 3 file frontend yang benar-benar memanggil backend**: `src/features/auth/services/authService.ts`, `src/features/password/services/forgotPasswordService.ts`, `src/features/password/services/resetPasswordService.ts`, plus interceptor di `src/core/api/api.ts`. Seluruh modul lain (accounts, dashboard, homeroom, master-data, migration, notifications, teacher-attendance) **masih memakai data dummy/local** dan **tidak melakukan fetch sama sekali**.
2. **Ada 4 mismatch endpoint aktif yang membuat alur auth/password pasti gagal (404)** saat demo dimatikan: path `/auth/forgot-password/verify` dan `/auth/change-password/verify` tidak terdaftar di backend; backend memakai `/forgot-password/verify-otp` + `/forgot-password/reset` dan `/change-password/verify-otp` + `/change-password/confirm`.
3. **Panjang OTP bertabrakan**: FE memaksa 6 digit numerik (`verifyOtpSchema.ts:3`, `OtpInput.tsx:31`), backend default **8 karakter** alfanumerik (`OTP_LENGTH=8`, charset `A-Z` tanpa I/L/O + `2-9`).
4. **Login dummy selalu diprioritaskan** tanpa guard `demo` (`useLogin.ts:101-105`), sehingga 8 akun hardcode di `core/dummy/accounts.ts` akan bypass backend di build produksi sekalipun.
5. **Semua state Loading/Empty/Error di modul non-auth bukan state jaringan**, melainkan toggle URL (`?state=`, `?notif=`, `?hist=`) dengan switcher yang sengaja disembunyikan (`SimSwitch` → `null`, `common.tsx:57-59`). Jadi UI-nya ada, tetapi tidak ada request di baliknya dan tidak ada retry nyata.
6. Backend **sangat lengkap** (37 controller, 20+ grup endpoint di `routes/routes.go`), mendukung pagination `page`/`limit`, search `q`, dan filter, tetapi **tidak ada endpoint yang mendukung sort/order** — urutan di-hardcode di repository.

### Batasan

- Folder backend dan database **berada di luar folder target** yang ditentukan. Keduanya dibaca secara read-only untuk verifikasi kontrak, bukan diubah. Laporan ini ditulis **hanya** di folder `D:\TA ABSENSI\TA\ta-absensi-dev\ta-absensi-dev`.
- Sesuai aturan audit (`Do not modify source code`, `Do not create mock data`), **implementasi fetching tidak dilakukan** di sesi ini. Task tersebut masuk FE WORK QUEUE (bagian F). Data dummy **sengaja dipertahankan** sebagai fallback/landasan konversi.
- Temuan backend diverifikasi dari source (`routes.go`, controller, DTO, service, repository), **bukan** dari `ENDPOINTS.md`/`README.md` saja. Dokumen tersebut memiliki several discrepancy yang dicatat di bagian E.
- Status `UNVERIFIED` dipakai bila konfirmasi memerlukan runtime/DB seed yang tidak dijalankan.

---

## A. Frontend Feature Inventory

Sumber: `src/core/routes/index.tsx:46-114`, `src/core/routes/appRoutes.tsx:26-42`, dan file `routes.tsx` tiap feature.

| Modul | Rute / Halaman | Fitur utama | Sumber data saat ini |
|---|---|---|---|
| Landing | `/` | Hero, bento, flow, peran, CTA, countdown | Statis (`landing/content.ts`, `screens.ts`) |
| Auth | `/login`, `/register`, `/register/google` | Login email+password, Google SSO, registrasi, strength meter | **API nyata** + dummy login |
| Password | `/forgot-password`, `/forgot-password/verify`, `/forgot-password/new-password`, `/change-password/*` | Request OTP, verifikasi OTP, reset password, ganti password | **API nyata** (sebagian path salah) |
| Dashboard | `/dashboard` | Kartu peran (staff/guru/wali kelas/siswa), jadwal, ringkasan, widget | Dummy `dashboard/data.ts`, `master-data/data/store.ts` |
| Notifikasi | `/notifikasi` | Bell + badge, daftar, filter, tandai dibaca, tandai semua | Fixture `notifications/services/fixtures.ts` + localStorage |
| Manajemen Akun | `/manajemen-akun`, `/tambah`, `/:id`, `/:id/ubah` | CRUD akun, filter role/status/archive, detail, dialog konfirmasi | Dummy `accounts/data.ts`, store Zustand |
| Master Data | `/data-master/siswa`, `/guru`, `/kelas`, `/mata-pelajaran`, `/tahun-ajaran` (+ detail/form) | CRUD + pencarian + filter + pagination | Dummy `master-data/data/store.ts` (120 siswa Generated) |
| Master Data (guru) | `/kelas-diajar`, `/mata-pelajaran` (MapelSaya) | Daftar kelas/mapel milik guru | Dummy store |
| Master Data (wali) | `/kelas-saya/siswa` | Daftar siswa kelas sendiri | Dummy store |
| Wali Kelas | `/manajemen-wali-kelas`, `/kelas`, `/kelas-saya` | Penugasan wali kelas, undang siswa, pengurus (siswa inti) | Dummy store + `homeroomService.ts` (lokal) |
| Kehadiran Guru | `/kehadiran-guru`, `/kehadiran`, `/kehadiran-guru/kode-cadangan`, `/kehadiran-guru/riwayat`, `/generate-qr`, `/kehadiran-guru/konfirmasi` | Scan QR kamera, konfirmasi, generate QR, kode cadangan, riwayat, ekspor | Dummy `teacher-attendance/data/dummy.ts` |
| Migrasi | `/migrasi-tahun-ajaran`, `/riwayat-migrasi`, `/migrasi` | Preview promosi, eksekusi migrasi, riwayat + detail | Dummy `migration/data/migration.ts` |
| Error | `/error/:code`, catch-all `*` | Halaman error 400/401/403/404/500/503 | Statis + router `errorElement` |

### Infrastruktur API yang sudah ada

- `src/core/api/api.ts:7-13` — axios instance, `baseURL = VITE_API_URL` = `http://localhost:8080/api/v1` (`.env:1`).
- `src/core/api/api.ts:16-22` — request interceptor `Bearer <token>` dari Zustand.
- `src/core/api/api.ts:27-47` — refresh token single-flight via raw axios ke `/auth/refresh`.
- `src/core/api/api.ts:56-109` — response interceptor: `401 AUTH_TOKEN_EXPIRED` → refresh + retry; `401 AUTH_SESSION_REVOKED|AUTH_UNAUTHORIZED` → logout + redirect; network/5xx → `/error/500` atau `/error/503`.
- `src/core/api/api.ts:114-144` — refresh proaktif 60 detik sebelum expired.
- `src/core/store/authStore.ts:5-45` — state auth persist di localStorage `e-absensi-auth`.
- **Tidak ada** `react-query`, `fetch()`, atau client HTTP lain. Semua state asynchronous ada di hook manual.

---

## B. API Requirement Matrix

Status: **EXISTING** (ada & cocok), **PARTIAL** (ada tapi belum penuh), **MISSING** (dibutuhkan UI tapi tidak ada), **UNVERIFIED** (tidak bisa dikonfirmasi).

### B.1 Auth & Password (FE benar-benar memanggil API)

| Feature | Method | Endpoint (FE) | Request | Expected Response | Backend Status |
|---|---|---|---|---|---|
| Registrasi | POST | `/auth/register` | `{name,email,nisn,password,confirm_password}` | `ApiResponse<User>` | **EXISTING** — `routes.go:786`, `dto/auth.go:5-12` |
| Login | POST | `/auth/login` | `{identifier,password,device_info?}` | `ApiResponse<AuthData>` | **EXISTING** — `routes.go:787`, `dto/auth.go:16-20` |
| Login Google | POST | `/auth/google` | `{id_token,nisn?,name?,device_info?}` | `ApiResponse<AuthData>` | **EXISTING** — `routes.go:788`, `dto/otp.go:34-48` |
| Profil saya | GET | `/auth/me` | — | `ApiResponse<AuthMeResponse>` | **EXISTING** — `routes.go:804`; **FE: fungsi ada tapi tidak dipanggil** (`authService.ts:35-38`) |
| Refresh | POST | `/auth/refresh` | `{refresh_token}` | `ApiResponse<AuthData>` | **EXISTING** — `routes.go:791` |
| Logout | POST | `/auth/logout` | `{refresh_token}` | `ApiResponse<null>` | **EXISTING** — `routes.go:805` |
| Logout semua | POST | `/auth/logout-all` | — | `{revoked_sessions}` | **EXISTING** — `routes.go:806` |
| Request OTP lupa sandi | POST | `/auth/forgot-password` | `{email}` | `{attempts_remaining,expires_at,resend_after_seconds}` | **EXISTING** — `routes.go:795`, `forgotPasswordService.ts:88-93` |
| Resend OTP lupa sandi | POST | `/auth/forgot-password/resend` | `{email}` | sama | **EXISTING** — `routes.go:797` |
| Verifikasi + reset (gabungan) | POST | `/auth/forgot-password/verify` | `{email,code,new_password}` | `void` | **MISSING** — tidak ada di `routes.go`. Backend: `POST /forgot-password/verify-otp` (`routes.go:798`, return `reset_token`) + `POST /forgot-password/reset` (`routes.go:799`, butuh `reset_token,new_password,confirm_password`). FE `resetPasswordService.ts:58-62` → **404**. |
| Request OTP ganti sandi | POST | `/auth/change-password/request` | — | OTPRequestedResponse | **EXISTING** — `routes.go:809` |
| Resend OTP ganti sandi | POST | `/auth/change-password/resend` | — | OTPRequestedResponse | **EXISTING** — `routes.go:811` |
| Verifikasi + konfirmasi ganti sandi | POST | `/auth/change-password/verify` | `{code,new_password}` | `void` | **MISSING** — tidak ada. Backend: `POST /change-password/verify-otp` (`routes.go:812`) + `POST /change-password/confirm` (`routes.go:813`). FE `authService.ts:86-91` → **404**. |
| Envelope respons | — | — | — | `{success,code,message,data,errors?}` | **EXISTING** — `utils/response.go:201-249`; tipe FE `auth/interface/auth.ts:8-14` cocok |
| Format OTP | — | — | 6 digit numerik (`verifyOtpSchema.ts:3`, `OtpInput.tsx:31`) | 8 char alfanumerik (default) | **PARTIAL / konflik** — `config/app.go:41-43`, `utils/otp.go:10-12,62-67`, `utils/validator.go:169` |

**Catatan login dummy:** `useLogin.ts:101-105` memanggil `matchDummyAccount()` **sebelum** `AuthServices.login()` dan tanpa guard `demo`, sehingga akun di `core/dummy/accounts.ts:12-103` selalu login lokal (token `dummy-token-<id>`, refresh token kosong). `utils/demo.ts:2` hanya dipakai di register/complete-google, bukan di login. Ini menyebabkan notifikasi juga fallback ke fixture karena `useNotifications.ts:12` mendeteksi prefix `dummy-token-`.

### B.2 Modul yang dibutuhkan UI tetapi BELUM ada fetch di FE

Semua baris di bawah adalah **EXISTING di backend** (terdaftar & terverifikasi di `routes.go`), tetapi **implementasi FE = MISSING**. Ini bukan "endpoint kurang", melainkan "konsumsi FE kurang".

| Feature / Modul UI | Method | Endpoint backend | Request (terverifikasi) | Response utama | Backend Status | FE Status |
|---|---|---|---|---|---|---|
| Daftar akun + pencarian + filter | GET | `/users` | `page,limit,q,role[],status,include_archived` | `{items[],meta{page,limit,total,total_pages}}` | **EXISTING** `routes.go:137-140` | MISSING |
| Detail akun | GET | `/users/:id` | path id | `UserAdminResponse` | **EXISTING** `routes.go:141-144` | MISSING |
| Buat akun | POST | `/users` | `{name,email,roles[]}` | `UserAdminResponse` | **EXISTING** `routes.go:145-148` | MISSING |
| Ubah akun | PATCH | `/users/:id` | `name?,email?,updated_at?` | `UserAdminResponse` | **EXISTING** `routes.go:157-160` | MISSING |
| Set status aktif/nonaktif | PATCH | `/users/:id/status` | `is_active,inactive_reason?,deactivation_reason?` | `UserAdminResponse` | **EXISTING** `routes.go:149-152` | MISSING |
| Ganti roles | PUT | `/users/:id/roles` | `{roles[]}` | `UserAdminResponse` | **EXISTING** `routes.go:153-156` | MISSING |
| Hapus akun | DELETE | `/users/:id` | path id | `data:null` | **EXISTING** `routes.go:161-164` | MISSING |
| Daftar tahun ajaran | GET | `/academic-years` | `page,limit,q,is_active,status,semester` | `{items,meta}` | **EXISTING** `routes.go:170-173` | MISSING |
| CRUD tahun ajaran | POST/PATCH/DELETE | `/academic-years`, `/academic-years/:id` | `name,semester(int 1/2),start_date,end_date?,is_active?,updated_at(req utk PATCH)` | `AcademicYearResponse` | **EXISTING** `routes.go:178-189` | MISSING |
| Daftar mapel | GET | `/subjects` | `page,limit,q,is_active,status` | `{items,meta}` | **EXISTING** `routes.go:195-198` | MISSING |
| CRUD mapel | POST/PATCH/DELETE | `/subjects`, `/subjects/:id` | `code,name,is_active?,updated_at(req)` | `SubjectResponse` | **EXISTING** `routes.go:203-214` | MISSING |
| Daftar kelas | GET | `/classes` | `page,limit,q,is_active,status,academic_year_id,grade_level` | `{items,meta}` | **EXISTING** `routes.go:220-223` | MISSING |
| CRUD kelas | POST/PATCH/DELETE | `/classes`, `/classes/:id` | `name,grade_level,academic_year_id,is_active?,updated_at(req)` | `ClassResponse` | **EXISTING** `routes.go:253-288` | MISSING |
| Daftar guru | GET | `/teachers` | `page,limit,q,is_active,status,subject_id` | `{items,meta}` | **EXISTING** `routes.go:302-305` | MISSING |
| Calon guru (dari user) | GET | `/teachers/candidates`, `/available-users` | `q` | `{items[]}` (tanpa pagination) | **EXISTING** `routes.go:294-301` | MISSING |
| Tambah/ubah guru | POST/PATCH | `/teachers`, `/teachers/:id` | `user_id,nip,subject_ids[],updated_at(req)` | `TeacherResponse` | **EXISTING** `routes.go:310-317` | MISSING |
| Daftar siswa | GET | `/students` | `page,limit,q,is_active,status,class_id,unassigned,include_archived` | `{items,meta}` | **EXISTING** `routes.go:323-326` | MISSING |
| Detail/ubah siswa | GET/PATCH | `/students/:id` | `name?,nisn?,class_id?,unassign_class?,updated_at(req)` | `StudentResponse` | **EXISTING** `routes.go:327-334` | MISSING |
| Ringkasan dashboard | GET | `/dashboard/summary` | — | `{active_roles[],today_holiday,staff_summary?}` | **EXISTING** `routes.go:767` (tanpa permission gate) | MISSING |
| Daftar notifikasi | GET | `/notifications` | `page,per_page,unread_only` | `{items[],pagination{page,per_page,total}}` | **EXISTING** `routes.go:748-751` | MISSING (FE `notificationService.ts:5-6` mengembalikan `[]`) |
| Jumlah belum dibaca | GET | `/notifications/unread-count` | — | `{unread_count}` | **EXISTING** `routes.go:752-755` | MISSING |
| Tandai dibaca / semua | PATCH | `/notifications/:id/read`, `/notifications/read-all` | path id | item / `{updated_count}` | **EXISTING** `routes.go:756-763` | MISSING (FE pakai localStorage) |
| Wali kelas | GET/PATCH | `/classes/wali-kelas`, `/classes/:id/wali-kelas` | `academic_year_id,status`; `wali_kelas_user_id,updated_at` | `{items[]}` / class object | **EXISTING** `routes.go:224-227,269-272` | MISSING |
| Calon siswa & anggota kelas | GET | `/classes/:id/eligible-students`, `/classes/:id/members` | `q`, path id | `{items[]}`, `{members[]}` | **EXISTING** `routes.go:242-252` | MISSING |
| Undang siswa / siswa inti | POST/PUT/PATCH/DELETE | `/classes/:id/members`, `/:id/siswa-inti/:position` | `student_id` | resp standar | **EXISTING** `routes.go:257-284` | MISSING |
| Preview migrasi | GET | `/academic-year-migration/preview` | — | `{migration_type,impact,class_mappings[],cooldown_warning,...}` | **EXISTING** `routes.go:677-680` | MISSING |
| Jalankan migrasi | POST | `/academic-year-migration/run` | `new_academic_year_name?,class_name_overrides[],confirm_cooldown_override?` | `MigrationRecordResponse` | **EXISTING** `routes.go:681-684` | MISSING |
| Riwayat migrasi | GET | `/academic-year-migration/history`, `/history/:id` | `page,limit` | `{items,meta}` | **EXISTING** `routes.go:685-692` | MISSING |
| Generate QR | POST | `/teacher-attendance/qr/generate` | `schedule_id?,class_id?` | `{qr_token,backup_code,expires_at,...}` | **EXISTING** `routes.go:507-511` | MISSING |
| Konfirmasi kehadiran | POST | `/teacher-attendance/confirm` | `qr_token?`,`backup_code?` | `TeacherAttendanceResponse` | **EXISTING** `routes.go:512-516` | MISSING |
| Jadwal aktif untuk QR | GET | `/teacher-attendance/qr/active-schedule` | `schedule_id?,class_id?` | `{schedule,status,...}` | **EXISTING** `routes.go:517-520` | MISSING |
| Daftar/riwayat kehadiran guru | GET | `/teacher-attendance` | `page,limit,date_from,date_to,preset,teacher_id,class_id,status` | `{items[],summary{},meta}` | **EXISTING** `routes.go:529-532` | MISSING |
| Detail & koreksi kehadiran | GET/PATCH | `/teacher-attendance/:id`, `/:id/keterangan`, `/:id/correct` | `keterangan?,status,updated_at(req)` | `TeacherAttendanceResponse` | **EXISTING** `routes.go:533-548` | MISSING |
| Ekspor kehadiran guru | GET | `/teacher-attendance/export` | `date_from,date_to,preset,teacher_id,class_id,status` | binary `.xlsx` | **EXISTING** `routes.go:525-528` | MISSING |
| Daftar peran | GET | `/roles` | — | `roles[]` | **EXISTING** `routes.go:128-131` | MISSING (FE pakai `dummy/session.ts`) |

### B.3 Endpoint backend lain yang tersedia (di luar kebutuhan FE saat ini)

Terverifikasi di `routes.go` namun **tidak ada halaman FE yang memakainya**: schedules, schedule-templates, school-holidays, school-activities, attendances (siswa), leave-requests, permission-letters, journals, activity-attendances, reports, activity-logs. Ini bukan blocker — initiative terpisah.

---

## C. Pagination, Search, Filter & Sorting Audit

### C.1 Frontend (semua klien-side, tanpa request)

| Modul | Pagination | Search | Filter | Sort | Evidence |
|---|---|---|---|---|---|
| Accounts | `usePaged`, `PER_PAGE=10` | `query` pada nama/email | multi-role, status, archive; chip removable | client-side | `hooks/useAccounts.ts:45-75`, `components/AccountFilters.tsx:24-67`, `components/common.tsx:400-414` |
| Master data (5 halaman) | `usePaged` + `Pagination` | input lokal | per halaman (status, tahun, grade, mapel) | client-side | `master-data/pages/*.tsx`, `components/common.tsx:231-615` |
| Homeroom | `usePaged` | `matches()` string | assigned/filled | client-side | `hooks/useHomeroom.ts:5-20`, `views/Classroom.tsx:20-37`, `components/Shared.tsx:17-20` |
| Migration history | `usePaged` | — | — | client-side | `HistorySection.tsx:41,119` |
| Notifications | `pageSize=7` lokal | — | all/unread | client-side | `views/NotificationsView.tsx:7-19` |
| Teacher attendance | `usePaged` | — | period, guru, kelas, status, selfOnly, rentang tanggal | client-side | `pages/AdminAttendancePage.tsx:81-82`, `HistoryPage.tsx:34` |

**Gap FE:**
- Tidak ada `page`/`limit`/`q` yang dikirim ke server; tidak ada sinkronisasi query param URL dengan state tabel (search tidak bisa di-bookmark/refresh).
- Debounce search: **tidak ada** (filter langsung tiap ketikan, tapi karena datanya lokal tidak ada biaya request).
- Reset filter: ada di AccountFilters (chip removable), tanpa API.
- Race condition saat query berubah saat loading: **tidak relevan** karena tidak ada request; pengecualian `useNotifications.ts:22-31` sudah punya guard `active`.

### C.2 Backend (terverifikasi dari source)

| Kapabilitas | Dukungan | Detail |
|---|---|---|
| Pagination | ✅ umum | `page` (default 1), `limit` (default 20, maks 100) — `utils/query.go`, dipakai users/master-data/teacher-attendance/migration-history. **Notifikasi pakai `per_page`** (fallback `limit`, di-clamp 20–100) — `notification_controller.go:23-43`, `notification_service.go:48-95`. |
| `total` & `total_pages` | ✅ | `meta{page,limit,total,total_pages}` di hampir semua list; notifikasi hanya `pagination{page,per_page,total}` (**tanpa `total_pages`**). |
| Search | ✅ | `q` dengan LIKE-escaped; users: name/email/NISN; academic-years: name; subjects: code/name; classes: name; teachers: name/email/NIP; students: name/email/NISN; candidates: `q`. |
| Filter | ✅ | users: `role[]`, `status`, `include_archived`; years: `is_active/status`, `semester`; subjects: `is_active/status`; classes: `academic_year_id`, `grade_level`, `status`; teachers: `subject_id`, `status`; students: `class_id`, `unassigned`, `include_archived`, `status`; teacher-attendance: `date_from,date_to,preset,teacher_id,class_id,status`; notifications: `unread_only`. Beberapa filter juga auto-scope by role (Wali Kelas). |
| Multi-filter simultan | ✅ | Dicompound di repository (mis. `user_repository.go:238-240`). |
| Sort / order | ❌ | **Tidak ada endpoint yang menerima `sort`/`order`.** Urutan hardcode: users `name ASC,id ASC` (`user_repository.go:202`), years `is_active DESC,start_date DESC,id DESC`, subjects `name ASC,id ASC`, classes `grade_level,name,id ASC`, students `u.name ASC,students.id ASC`, teacher-attendance `date DESC,start_time ASC,id DESC`, notifications `created_at DESC`. |
| Boundary handling | ✅ (BE) | `page/limit` divalidasi (default saat <1, clamp ≤100), kecuali notifikasi yang silent-default. |
| Pagination setelah search/filter | ✅ (BE) | `q` & filter masuk ke query sebelum COUNT — meta total mengikuti hasil filter. |
| Pagination notifikasi | ⚠️ PARTIAL | `per_page` tidak konsisten dengan `limit` di modul lain; `total_pages` tidak dikirim → FE harus hitung sendiri. |

**Kesimpulan C:** tidak ada *missing backend capability* untuk pagination/search/filter pada modul yang dipakai FE. Satu-satunya kekurangan backend adalah **tidak adanya sortasi dinamis** dan **inkonsistensi param notifikasi**. Semua kekurangan lain ada di sisi FE (belum wiring).

---

## D. UI State Matrix

Legenda: **IMPLEMENTED** = benar-benar dirender di JSX · **PARTIAL** = dirender tapi bukan state asli/dummy · **MISSING** = tidak dirender · **N/A** · **UNVERIFIED**.

> Catatan lintas modul: hampir semua Loading/Empty/Error/Stale di accounts, dashboard, homeroom, master-data, migration, teacher-attendance adalah **skenario URL** (`?state=`, `?hist=`) via `useSim()` (`master-data/components/common.tsx:40-54`) atau `useStateParam()` (`teacher-attendance/components/parts.tsx:116-119`). Switchernya disembunyikan: `SimSwitch` → `null` (`common.tsx:57-59`), `ScenarioPicker` → `null` (`parts.tsx:83-85`).

| Module / Page | Loading | Success | Empty | Error | Interaction States | Evidence |
|---|---|---|---|---|---|---|
| core StateBox | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED (tombol "Coba lagi") | `ui/StateBox/index.tsx:13-36` |
| core PageLoader | IMPLEMENTED | N/A | N/A | N/A | — | `ui/PageLoader/PageLoader.tsx:3-9`, fallback router |
| core Toast | N/A | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (success/danger) | `ui/Toast/index.tsx:5-40` |
| core Modal / Alert | N/A | N/A | N/A | IMPLEMENTED | IMPLEMENTED (confirm/cancel) | `ui/Modal/Modal.tsx:29-61`, `ui/Alert/Alert.tsx:12-33` |
| core ErrorPage | N/A | N/A | N/A | IMPLEMENTED | IMPLEMENTED (navigasi) | `errors/pages/ErrorPage.tsx:11-62,161-182` |
| ProtectedRoute / RoleGuard | N/A | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (AccessDenied) | `routes/ProtectedRoute.tsx:10-16`, `routes/RoleGuard.tsx:5-29` |
| lazyWithRetry | IMPLEMENTED | N/A | N/A | IMPLEMENTED | IMPLEMENTED (1× reload) | `routes/lazyWithRetry.ts:3-18` |
| accounts — List | PARTIAL | IMPLEMENTED | PARTIAL | PARTIAL | IMPLEMENTED (search/filter chips, pagination, no-result) | `AccountList.tsx:35-91`, `AccountFilters.tsx:24-67` |
| accounts — Detail | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (self-disable guard) | `AccountDetail.tsx:31-38,48-57,74-108` |
| accounts — Form | PARTIAL | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (pristine/dirty, `aria-invalid`, submit disabled, confirm email-change) | `AccountForm.tsx:18-33,49,68-77,113-145` |
| accounts — Dialogs | N/A | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (delete retype, reason, disabled) | `AccountDialogs.tsx:36-40,112-143,179-231` |
| dashboard — Page | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED | `DashboardPage.tsx:44-85`, `hooks/useDashboard.ts:77-92` |
| dashboard — Widgets/Panel | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (retry) | `components/Widgets.tsx:80-160` |
| dashboard — Staff/Class/Schedule | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (skeleton, "Gagal memuat", holiday banner) | `StaffDashboard.tsx:60-93`, `ClassDashboard.tsx:33-188`, `Schedule.tsx:39-50` |
| homeroom — Classroom / Management | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (tabs, search no-result, disabled edit) | `views/Classroom.tsx:35-85`, `views/Management.tsx:26-78` |
| homeroom — AssignmentDialog / Officers | N/A | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED (confirm, disabled save) | `components/AssignmentDialog.tsx:27-74`, `components/Officers.tsx:23-26` |
| master-data — Guru | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (validasi, duplikat NIP, stale banner) | `pages/Guru.tsx:94-95,142-144,174-185,246` |
| master-data — Kelas | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (ConfirmModal, NotFound, delete guard) | `pages/Kelas.tsx:151-152,177,217-225,298-341,378` |
| master-data — Mapel | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (ConfirmModal in-use, validasi) | `pages/Mapel.tsx:115-176,242,259-265` |
| master-data — Siswa | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (validasi, callout, edit/save) | `pages/Siswa.tsx:101,143-154,202-206,233-263` |
| master-data — TahunAjaran | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (delete-error alert, ConfirmModal, validasi) | `pages/TahunAjaran.tsx:117-170,238,335-342` |
| migration — Page | PARTIAL | IMPLEMENTED | N/A | PARTIAL | IMPLEMENTED (preview spinner/error, processing, failed, cooldown, close-guard) | `MigrationPage.tsx:140-145,169-249,251-315,362-468` |
| migration — PromotionForm | N/A | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (validasi, submit gating) | `PromotionForm.tsx:39-69,94,124,169` |
| migration — HistorySection | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (detail error, pagination disabled) | `HistorySection.tsx:41,87-103,158-173,207-236` |
| notifications — View | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (filter, pagination boundary) | `views/NotificationsView.tsx:7-42` |
| notifications — List / Bell | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (skeleton, retry, badge, MarkAll disabled) | `components/NotificationList.tsx:15-62`, `components/NotificationBell.tsx:38-48` |
| notifications — hook | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED (race guard `active`, retry) | `hooks/useNotifications.ts:20-59` — tapi fetch returns fixture/`[]` |
| teacher-attendance — Scan | IMPLEMENTED | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (camera denied, expired, rate-limited disabled) | `pages/ScanPage.tsx:148-186,316-511` |
| teacher-attendance — Confirm | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (countdown, recorded, forbidden, retry) | `pages/ConfirmPage.tsx:115-351` |
| teacher-attendance — History | PARTIAL | IMPLEMENTED | IMPLEMENTED | **MISSING retry** | IMPLEMENTED (invalid range, download states, disabled) | `pages/HistoryPage.tsx:31-62,109-130,187-193` — StateBox error tanpa `onRetry` di `:123-126` |
| teacher-attendance — BackupCode | PARTIAL | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (input+button disabled, validasi) | `pages/BackupCodePage.tsx:11-17,42-49,148-164` |
| teacher-attendance — AdminPage | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (export banner, inline edit, drawer) | `pages/AdminAttendancePage.tsx:114-141,143-219,253-303` |
| teacher-attendance — AdminDialogs | PARTIAL | IMPLEMENTED | IMPLEMENTED | PARTIAL | IMPLEMENTED (loading disabled, validasi) | `components/AdminDialogs.tsx:83-132,170-257,391-394` |
| auth — Login / Register | IMPLEMENTED | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (alert, field error, submitting disabled, error map) | `LoginForm.tsx:49-77`, `RegisterForm.tsx:38-115`, `hooks/useLogin.ts:117-159,252` |
| auth — CompleteGoogleProfile | IMPLEMENTED | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (session-expired lock) | `components/CompleteGoogleProfileForm.tsx:31-91` |
| password — Forgot/Verify/Reset | IMPLEMENTED | IMPLEMENTED | N/A | IMPLEMENTED | IMPLEMENTED (cooldown, attempts, resend disabled, success screen) | `ForgotPasswordForm.tsx:65-116`, `VerifyOtpForm.tsx:75-126`, `ResetPasswordForm.tsx:41-80` |
| session bootstrap | IMPLEMENTED | IMPLEMENTED | N/A | PARTIAL | IMPLEMENTED | `main.tsx:11-14`, `hooks/useSessionBootstrap.ts:8-42` — network error dianggap expired, tanpa error screen khusus |

### Gap UI state prioritas

1. **Retry nyata tidak ada** di semua list page; state error hanya bisa dipicu via URL dan tombol retry tidak melakukan request (mis. `HistoryPage.tsx:123-126` bahkan tidak punya `onRetry`).
2. **Toast hanya `success|danger`** (`Toast/index.tsx:5`) — tidak ada info/warning; feedback lain memakai Alert/banner.
3. **Error boundary hanya di router** (`routes/index.tsx:49`), tidak ada component-level boundary; render error di satu halaman → seluruh halaman jadi 500.
4. **Stale/partial data tidak terdeteksi** — `StaleBanner` murni skenario URL; tidak ada ETag/version check. `updated_at` sudah tersedia di hampir semua DTO BE untuk optimistic locking.
5. **Upload: NOT APPLICABLE** — frontend tidak punya fitur upload file sama sekali (shortcut "upload" di dashboard hanya tautan navigasi). Backend punya endpoint upload surat izin (`/permission-letters`, `routes.go:604-607`) yang belum dipakai.
6. **Bug data kosong di migrasi**: `MigrationPage.tsx:406,410` membaca `SEMESTER_STATUS.startDate/endDate`, padahal `migration/data/migration.ts:10-14` mendefinisikan `start`/`end` → sel "Tanggal mulai/berakhir" kosong.
7. **Change-password route tidak terlindungi di DEV** (`routes/index.tsx:39-40`); komentar di `:35-38` mengakui TODO `setAuth`.
8. **Dead code**: `core/app/App.tsx` (starter Vite) tidak dipakai; `core/app/providers.tsx` kosong. Tidak berdampak runtime.

---

## E. Backend Request List

### E.1 Terkonfirmasi — WAJIB (blocker integrasi)

| # | Kebutuhan | Expected behavior | Prioritas | Evidence |
|---|---|---|---|---|
| BE-1 | Endpoint `POST /api/v1/auth/forgot-password/verify-otp` + `POST /api/v1/auth/forgot-password/reset` sudah ada — **FE yang harus diperbaiki**, bukan BE menambah endpoint. Jika BE ingin tetap menyediakan endpoint gabungan `/forgot-password/verify`, itu endpoint baru (opsional). | Verifikasi mengembalikan `reset_token`; reset menerima `reset_token,new_password,confirm_password` | **HIGH** (FE-side) | `routes.go:798-799`, `dto/otp.go:20-24,59-63`, FE `resetPasswordService.ts:58` |
| BE-2 | Konfirmasi panjang/format OTP ke FE | Kirimkan konfigurasi `otp_length` (default 8) dan charset melalui endpoint publik/config, atau FE dibuat dinamis | **HIGH** | `config/app.go:41-43`, `utils/otp.go:10-12`, FE `verifyOtpSchema.ts:3` |
| BE-3 (opsional) | Endpoint gabungan verifikasi+reset untuk change-password | Jika FE tetap pakai satu call, sediakan `POST /auth/change-password/verify` yang menerima `{code,new_password}` dan menggantikan 2-langkah | MEDIUM | `routes.go:812-814` vs FE `authService.ts:89` |
| BE-4 | Inkonsistensi param pagination notifikasi | Standarisasi `limit` (atau dokumentasikan `per_page`) dan tambahkan `total_pages` di `pagination` agar FE tidak hitung sendiri | MEDIUM | `notification_controller.go:23-43`, `dto/notification.go:8-29` |
| BE-5 | Sorting dinamis (jika UI butuh) | Tambahkan `sort_by` + `order=asc\|desc` (whitelist field) pada list users/master-data/teacher-attendance. Saat ini **tidak ada** | LOW (nice-to-have) | repository order hardcode: `user_repository.go:202`, dll. |
| BE-6 | Response `/auth/me` — verifikasi tipe `roles[]` | FE `User.roles: string[]` (`auth/interface/auth.ts:24`). Jika BE mengembalikan objek role (`UserAdminResponse.roles[{id,name,...}]`), FE perlu mapping | **UNVERIFIED** — perlu cek `dto/auth.go:33-56` saat runtime | `dto/auth.go`, FE `auth/interface/auth.ts:16-25` |

### E.2 Temporary/Discrepancy dokumen (bukan perubahan kode)

- `ENDPOINTS.md` mengiklankan `GET /api/v1/permissions/matrix` tetapi **F2.7 melarang** dan `routes.go:127-131` hanya mendaftarkan `/roles`. FE tidak boleh mengandalkan doc ini.
- Doc menyebut field `active_semester` (`semester_1`/`semester_2`), kode memakai `semester` int16 (1/2) — `dto/master_data.go:35-53`.
- Doc menyebut izin koreksi `teacher_attendance.annotate`, kode memakai `teacher_attendance.correct` — `routes.go:541-548`, `models/permission.go:92`.
- Doc menyebut OTP 6 char, kode default 8 (4–10) — lihat BE-2.
- Doc menyebut `/schedule-templates/template` vs `/schedules/template`, dan endpoint `convert-to-activity`/`revert-to-lesson` tidak terdaftar (`routes.go:399-402`).
- `PATCH /users/:id` `updated_at` bersifat opsional di kode (`dto/user_admin.go:87`), doc kontradiktif.

### E.3 Database

Tidak ditemukan kebutuhan kolom/tabel/relasi baru untuk modul yang saat ini ada di FE. Schema di `database/sql/001-048` sudah mencakup users, roles, permissions, academic_years, subjects, teachers, students, classes, attendances, migration, notifications. **Suspected dependency (tidak dikonfirmasi):** role `siswa_inti` yang dipakai FE (`master-data/routes.tsx`, `homeroom/routes.tsx`) perlu dipastikan ada sebagai seed role/permission di DB — status **UNVERIFIED** tanpa menjalankan migrasi/seed.

---

## F. Frontend Work Queue

Semua task ini **dapat dikerjakan FE tanpa menunggu BE** (kecuali ditandai).

### F.0 Blocker — perbaiki dulu (HIGH)

1. **Perbaiki path reset password** di `resetPasswordService.ts:58` → dua call: `POST /auth/forgot-password/verify-otp` (`{email,code}` → `reset_token`) lalu `POST /auth/forgot-password/reset` (`{reset_token,new_password,confirm_password}`). Tambahkan field `confirm_password` ke `ResetPasswordPayload`. Simpan `reset_token` di memori, bukan `code`.
2. **Perbaiki path ganti password** di `authService.ts:86-91` → `POST /auth/change-password/verify-otp` lalu `POST /auth/change-password/confirm`. Sesuaikan tipe `ChangePasswordPayload`.
3. **OTP dinamis** — jangan hardcode 6 digit. Terima panjang dari konfigurasi/response BE (BE-2); sementara, gunakan 8 agar tidak 422. Update `verifyOtpSchema.ts:3` dan `OtpInput.tsx:31`.
4. **Pindahkan dummy login di belakang guard `demo`** (`useLogin.ts:101-105`) agar produksi memakai backend. Pertahankan file dummy (jangan dihapus) sebagai fallback DEV.

### F.1 API service & tipe (menunggu F.0 selesai)

5. Buat service per modul mengikuti pola `authService.ts`: `userService`, `masterDataService`, `dashboardService`, `notificationService` (ganti isi `notificationService.ts:5-6`), `homeroomService` (ganti isi `homeroomService.ts`), `migrationService`, `teacherAttendanceService`. Semua via `api` dari `core/api/api.ts` (auto Bearer + refresh).
6. Tambahkan interface TypeScript untuk setiap kontrak di Matrix B.2: `PagedResponse<T>{items,meta{page,limit,total,total_pages}}`, `UserAdmin`, `AcademicYear`, `Subject`, `Class`, `Teacher`, `Student`, `DashboardSummary`, `NotificationItem`, `MigrationRecord`, `TeacherAttendanceRow`.
7. Samakan `User.roles` (`auth/interface/auth.ts:24`) dengan tipe aktual `/auth/me` setelah BE-6 dikonfirmasi.

### F.2 Fetching + state handling

8. Ganti store dummy `useAccounts`, `useMaster`, fixtures dengan hook async: `useAccounts` (`page,limit,q,role,status,archive`) → state `idle|loading|success|empty|error`, `refetch()`.
9. Hubungkan `ListState`/`StateBox` ke state request asli di semua list page; aktifkan `onRetry` (termasuk `HistoryPage.tsx:123-126`).
10. Tambahkan race guard `active` / `AbortController` pada setiap hook yang menggantikan state lokal (pola sudah ada di `useNotifications.ts:22-31`).
11. Terapkan optimistic-lock `updated_at` pada semua PATCH (field sudah wajib di DTO master-data).
12. Dashboard: panggil `GET /dashboard/summary`, gabungkan dengan role dari auth store, hapus ketergantungan pada `dashboard/data.ts` secara bertahap.
13. Notifikasi: panggil `/notifications`, `/unread-count`, `PATCH /:id/read`, `PATCH /read-all`; ganti localStorage read-state dengan server state.
14. Teacher attendance: wiring QR generate/confirm/active-schedule, list+summary, export `.xlsx` (pakai `responseType:"blob"`).
15. Migration: wiring preview/run/history; perbaiki bug field `startDate/endDate` → `start/end` di `MigrationPage.tsx:406,410`.

### F.3 Pagination / search / filter / sorting

16. Kirim `page`, `limit`, `q`, filter ke server; simpan di query param URL (`useSearchParams`) agar bisa refresh/bookmark.
17. Tambahkan debounce 300ms untuk search sebelum request.
18. Reset `page=1` saat search/filter berubah; pertahankan `q` saat toggle filter (sesuai perilaku chip di `AccountFilters.tsx`).
19. Tangani boundary: tombol prev disabled di `page=1`, next disabled di `page >= total_pages`; hitung `total_pages` untuk notifikasi (BE-4).
20. Sorting: karena BE belum ada (BE-5), FE bisa temporary client-side sorting untuk data pada halaman aktif, dengan catatan bukan global sort.

### F.4 Form / CRUD / feedback

21. Submit form: `isSubmitting` dari status request nyata (bukan `?state=loading`); disable tombol + spinner (pola `Button.tsx:24,27`).
22. Mapping error 422 `errors[{field,code,message}]` ke field form; error 403/404 ke Alert/Toast.
23. Delete confirmation + retype email sudah ada di `AccountDialogs.tsx:179-231` — tinggal sambungkan ke `DELETE /users/:id`.
24. Toast: tambahkan variant `info`/`warning` bila diperlukan (`Toast/index.tsx:5`).
25. Tambahkan component-level error boundary per halaman agar tidak jatuh ke 500 global.

---

## G. Integration Blockers

| Blocker | Dampak | Status | Pemilik |
|---|---|---|---|
| Path `/auth/forgot-password/verify` & `/auth/change-password/verify` tidak ada di BE | Alur lupa & ganti sandi 404 | **Terkonfirmasi** | FE (F.0.1–2) |
| OTP 6 digit vs 8 char alfanumerik | Semua verifikasi OTP ditolak 422 | **Terkonfirmasi** | FE + BE-2 |
| Dummy login tanpa guard | Akun dummy bypass backend di produksi; notifikasi jadi fixture | **Terkonfirmasi** | FE (F.0.4) |
| `notificationService` mengembalikan `[]` saat `demo=false` | Notifikasi kosong untuk user backend asli | **Terkonfirmasi** | FE (F.2.13) |
| Tidak ada `react-query`/layer fetching | Setiap modul perlu hook async baru | **Terkonfirmasi** | FE (F.1–2) |
| Tidak ada sort di BE | Sort global tidak bisa diimplementasi | **Terkonfirmasi** | BE-5 (LOW) |
| `per_page` vs `limit` + tidak ada `total_pages` notifikasi | Pagination FE harus normalisasi | **Terkonfirmasi** | BE-4 / FE (F.3.19) |
| Tipe `roles[]` di `/auth/me` belum diverifikasi | Bisa mismatch dengan `User.roles: string[]` | **UNVERIFIED** | BE-6 |
| Seed role `siswa_inti` belum dikonfirmasi | RoleGuard bisa menolak user | **UNVERIFIED** | BE (DB seed) |

---

## H. Priority Summary

### HIGH — memblokir fungsi / UI rusak
- H1: Path reset & ganti password salah → 404 (F.0.1, F.0.2).
- H2: Panjang/format OTP bertabrakan (F.0.3, BE-2).
- H3: Dummy login mengabaikan backend di produksi (F.0.4).
- H4: 9 modul utama tidak terhubung ke API sama sekali — seluruh data akan hilang saat refresh (F.1–F.2).
- H5: `notificationService` return `[]` untuk user asli (F.2.13).

### MEDIUM — interaksi/feedback penting belum ada
- M1: Retry nyata tidak ada di list page; `HistoryPage` error tanpa tombol retry.
- M2: Race condition & stale data tidak ditangani (guard `active` baru ada di notifikasi).
- M3: URL state tidak sinkron dengan filter/search/pagination.
- M4: Inkonsistensi pagination notifikasi + `total_pages`.
- M5: Optimistic locking `updated_at` belum dikirim FE.
- M6: Bug field tanggal kosong di halaman migrasi.

### LOW — perbaikan minor
- L1: Sorting dinamis BE (tidak ada).
- L2: Toast variant info/warning.
- L3: Component-level error boundary.
- L4: Dead code (`App.tsx`, `providers.tsx`) & konstanta simulasi sisa.
- L5: Change-password guard dilewati di DEV.

---

## Lampiran — Dua Work Queue

### FE WORK QUEUE
1. F.0.1–F.0.4 — koreksi endpoint auth/password, OTP dinamis, guard dummy login. **(HIGH)**
2. F.1 — service + TypeScript interface per modul (8 service). **(HIGH)**
3. F.2 — hook async + state `idle/loading/success/empty/error` + retry + race guard + `updated_at`. **(HIGH)**
4. F.3 — pagination/search/filter via query param + debounce + boundary. **(MEDIUM)**
5. F.4 — submit state, error mapping, delete confirm wiring, toast, error boundary. **(MEDIUM)**
6. F.2.15 — perbaiki bug `startDate/endDate` di `MigrationPage.tsx:406,410`. **(MEDIUM)**

### BE REQUEST QUEUE
1. BE-2 — kirim konfigurasi `otp_length`/charset ke FE. **(HIGH)**
2. BE-1 — konfirmasi kontrak 2-langkah reset; (opsional) endpoint gabungan jika FE ingin 1 call. **(HIGH — koordinasi, bukan endpoint baru wajib)**
3. BE-6 — konfirmasi bentuk `roles[]` pada `/auth/me`. **(MEDIUM, UNVERIFIED)**
4. BE-4 — standarisasi `limit` + tambah `total_pages` pada notifikasi. **(MEDIUM)**
5. BE-3 — (opsional) endpoint gabungan change-password. **(MEDIUM)**
6. BE-5 — (opsional) `sort_by` + `order` pada list endpoints. **(LOW)**
7. BE-DB — konfirmasi seed role/permission `siswa_inti`. **(UNVERIFIED)**

---

### Penutup Ponytail

Yang **tidak** saya lakukan: tidak mengubah source, tidak menghapus data dummy, tidak membuat mock/data baru, tidak menyentuh backend/database, dan tidak mengimplementasi fetching — semuanya masuk work queue sesuai aturan audit-only. Yang belum diverifikasi: bentuk `roles[]` di `/auth/me` dan seed role `siswa_inti` (butuh runtime/DB); keduanya ditandai `UNVERIFIED`, bukan asumsi. Risiko terbesar: 8 akun dummy continu login lewat backend di produksi sampai F.0.4 dikerjakan.
