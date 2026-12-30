-- Data uji Enjellina (E05-E08, C02, C03, C04, C07). Dijalankan di absensi_uji_enjellina setelah absensi.dump dipulihkan.
-- Jam slot hari ini relatif terhadap waktu seed dijalankan. ID jadwal 1-12 tetap, dirujuk PANDUAN-UJI-ENJELLINA.md.
\set ON_ERROR_STOP on
SET timezone = 'Asia/Jakarta';
BEGIN;

DO $$ BEGIN
  IF current_database() <> 'absensi_uji_enjellina' THEN
    RAISE EXCEPTION 'Seed ini hanya boleh dijalankan di absensi_uji_enjellina, bukan %', current_database();
  END IF;
  IF localtime < '05:00' OR localtime > '19:00' THEN
    RAISE EXCEPTION 'Jalankan antara 05.00 dan 19.00 supaya semua slot tetap di hari yang sama';
  END IF;
END $$;

CREATE TEMP TABLE w AS SELECT date_trunc('minute', localtimestamp) AS n, current_date AS t;

-- Tahun ajaran aktif berasal dari dump. ID jadwal dan kegiatan dimulai dari 1 karena dirujuk panduan.
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM academic_years WHERE is_active) = 1, 'dump harus punya satu tahun ajaran aktif';
  ASSERT NOT EXISTS (SELECT 1 FROM schedules) AND NOT EXISTS (SELECT 1 FROM school_activities), 'dump sudah berisi jadwal/kegiatan, ID tetap tidak bisa dipakai';
END $$;
SELECT setval(pg_get_serial_sequence('schedules','id'), 1, false), setval(pg_get_serial_sequence('school_activities','id'), 1, false);
INSERT INTO subjects (code, name) VALUES ('UJI-MTK','Matematika'), ('UJI-BIN','Bahasa Indonesia'), ('UJI-IPA','IPA');

-- Akun. roles disisipkan sesuai urutan tulisannya (regresi urutan role E05-F03/F08).
CREATE TEMP TABLE a (ord serial, email text, name text, roles text[], nip text, class_no int, position text);
INSERT INTO a (email, name, roles, nip, class_no, position) VALUES
 ('admin@uji.local',        'Admin Uji',              '{admin}',NULL,NULL,NULL),
 ('wakakur@uji.local',      'Waka Kurikulum Uji',     '{waka_kurikulum}',NULL,NULL,NULL),
 ('wakasis@uji.local',      'Waka Kesiswaan Uji',     '{waka_kesiswaan}',NULL,NULL,NULL),
 ('waka.sis-kur@uji.local', 'Waka Kesiswaan+Kurikulum','{waka_kesiswaan,waka_kurikulum}',NULL,NULL,NULL),
 ('waka.kur-sis@uji.local', 'Waka Kurikulum+Kesiswaan','{waka_kurikulum,waka_kesiswaan}',NULL,NULL,NULL),
 ('guru1@uji.local',        'Guru Satu (QR)',         '{guru_mapel}','UJI-001',NULL,NULL),
 ('guru2@uji.local',        'Guru Dua (Kode)',        '{guru_mapel}','UJI-002',NULL,NULL),
 ('guru3@uji.local',        'Guru Tiga (Pengganti)',  '{guru_mapel}','UJI-003',NULL,NULL),
 ('guru4@uji.local',        'Guru Empat (Asal)',      '{guru_mapel}','UJI-004',NULL,NULL),
 ('guru5@uji.local',        'Guru Lima (Impor)',      '{guru_mapel}','UJI-005',NULL,NULL),
 ('wali1@uji.local',        'Wali Kelas Satu',        '{wali_kelas}','UJI-011',NULL,NULL),
 ('wali2@uji.local',        'Wali Kelas Dua',         '{wali_kelas}','UJI-012',NULL,NULL),
 ('wali3@uji.local',        'Wali Kelas Tiga',        '{wali_kelas}','UJI-013',NULL,NULL),
 ('wali4@uji.local',        'Wali Kelas Empat',       '{wali_kelas}','UJI-014',NULL,NULL),
 ('inti1@uji.local',        'Inti Satu',              '{siswa_inti}',NULL,1,'ketua_kelas'),
 ('siswa.a@uji.local',      'A Andi',                 '{siswa}',NULL,1,NULL),
 ('siswa.b@uji.local',      'B Bunga',                '{siswa}',NULL,1,NULL),
 ('siswa.c@uji.local',      'C Citra',                '{siswa}',NULL,1,NULL),
 ('siswa.d@uji.local',      'D Dimas',                '{siswa}',NULL,1,NULL),
 ('siswa.e@uji.local',      'E Eka',                  '{siswa}',NULL,1,NULL),
 ('siswa.f@uji.local',      'F Fajar',                '{siswa}',NULL,1,NULL),
 ('siswa.g@uji.local',      'G Gita',                 '{siswa}',NULL,1,NULL),
 ('siswa.h@uji.local',      'H Hasan',                '{siswa}',NULL,1,NULL),
 ('siswa.i@uji.local',      'I Indah (Alpha 3)',      '{siswa}',NULL,1,NULL),
 ('siswa.j@uji.local',      'J Joko (Alpha 5)',       '{siswa}',NULL,1,NULL),
 ('siswa.k@uji.local',      'K Kiki (Alpha 9)',       '{siswa}',NULL,1,NULL),
 ('inti2@uji.local',        'Inti Dua',               '{siswa_inti}',NULL,2,'ketua_kelas'),
 ('siswa.l@uji.local',      'L Lina (Alpha 3)',       '{siswa}',NULL,2,NULL),
 ('siswa.m@uji.local',      'M Miko (Alpha 5)',       '{siswa}',NULL,2,NULL),
 ('siswa.n@uji.local',      'N Nina',                 '{siswa}',NULL,2,NULL),
 ('siswa.o@uji.local',      'O Omar',                 '{siswa}',NULL,2,NULL),
 ('siswa.p@uji.local',      'P Putri',                '{siswa}',NULL,2,NULL),
 ('siswa.q@uji.local',      'Q Qori (Alpha 2)',       '{siswa}',NULL,3,NULL),
 ('siswa.r@uji.local',      'R Rudi',                 '{siswa}',NULL,3,NULL),
 ('siswa.s@uji.local',      'S Sari',                 '{siswa}',NULL,3,NULL),
 ('siswa-inti@uji.local',   'Rangkap Siswa+Inti',     '{siswa,siswa_inti}',NULL,3,'wakil_ketua'),
 ('inti-siswa@uji.local',   'Rangkap Inti+Siswa',     '{siswa_inti,siswa}',NULL,3,'sekretaris_1'),
 ('inti4@uji.local',        'Inti Empat',             '{siswa_inti}',NULL,4,'ketua_kelas'),
 ('siswa.t@uji.local',      'T Tono',                 '{siswa}',NULL,4,NULL),
 ('siswa.u@uji.local',      'U Umi',                  '{siswa}',NULL,4,NULL),
 ('siswa.v@uji.local',      'V Vino',                 '{siswa}',NULL,4,NULL),
 ('siswa.w@uji.local',      'W Wulan',                '{siswa}',NULL,4,NULL);

INSERT INTO users (name, email, username, password_hash)
SELECT name, email, 'uji.'||split_part(email,'@',1),
       (SELECT password_hash FROM users WHERE email = 'admin@example.com') FROM a ORDER BY ord;
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM a CROSS JOIN LATERAL unnest(a.roles) WITH ORDINALITY x(role, pos)
JOIN users u USING (email) JOIN roles r ON r.name = x.role ORDER BY a.ord, x.pos;
INSERT INTO teachers (user_id, nip) SELECT u.id, a.nip FROM a JOIN users u USING (email) WHERE a.nip IS NOT NULL ORDER BY a.ord;
INSERT INTO classes (name, grade_level, academic_year_id, wali_kelas_user_id)
SELECT 'X Uji '||g, 10, (SELECT id FROM academic_years WHERE is_active), (SELECT id FROM users WHERE email = 'wali'||g||'@uji.local')
FROM generate_series(1,4) g ORDER BY g;
INSERT INTO students (user_id, nisn, class_id, siswa_inti_position)
SELECT u.id, lpad((9000000000 + a.ord)::text,10,'0'), c.id, a.position
FROM a JOIN users u USING (email) JOIN classes c ON c.name = 'X Uji '||a.class_no ORDER BY a.ord;

-- Pintasan pencarian ID.
CREATE FUNCTION pg_temp.usr(e text) RETURNS bigint LANGUAGE sql AS $$ SELECT id FROM users WHERE email = e||'@uji.local' $$;
CREATE FUNCTION pg_temp.tch(g int) RETURNS bigint LANGUAGE sql AS $$ SELECT id FROM teachers WHERE nip = 'UJI-00'||g $$;
CREATE FUNCTION pg_temp.sis(e text) RETURNS bigint LANGUAGE sql AS $$ SELECT id FROM students WHERE user_id = pg_temp.usr(e) $$;
CREATE FUNCTION pg_temp.cls(g int) RETURNS bigint LANGUAGE sql AS $$ SELECT id FROM classes WHERE name = 'X Uji '||g $$;
CREATE FUNCTION pg_temp.sub(c text) RETURNS bigint LANGUAGE sql AS $$ SELECT id FROM subjects WHERE code = 'UJI-'||c $$;

INSERT INTO teacher_subjects (teacher_id, subject_id)
SELECT pg_temp.tch(g), pg_temp.sub(s) FROM (VALUES (1,'MTK'),(2,'BIN'),(3,'IPA'),(4,'IPA'),(5,'MTK')) v(g,s);

-- Jadwal 1-12: satu baris per kebutuhan kasus.
CREATE TEMP TABLE j (id int, d int, s interval, e interval, c int, g int, m text);
INSERT INTO j VALUES
 (1, 0,'-10 min','180 min',1,1,'MTK'),  -- T06-01, T05-01
 (2, 0,'-10 min','180 min',2,2,'BIN'),  -- T06-04
 (3, 0,'-10 min','6 min',  3,4,'IPA'),  -- T06-02
 (4, 0,'190 min','230 min',3,4,'IPA'),  -- C03
 (5, 0,'-70 min','-30 min',3,4,'IPA'),  -- T07-01
 (6, 0,'-70 min','-30 min',1,1,'MTK'),  -- T07-04
 (7, 1,NULL,NULL,1,1,'MTK'),            -- T05-08
 (8, 1,NULL,NULL,2,2,'BIN'),            -- T07-02
 (9, 1,NULL,NULL,3,4,'IPA'),            -- T07-05
 (10,2,NULL,NULL,3,4,'IPA'),            -- C07
 (11,7,NULL,NULL,3,4,'IPA'),            -- T05-06 H-7
 (12,8,NULL,NULL,3,4,'IPA');            -- T05-06 H-8
INSERT INTO schedules (date, start_time, end_time, class_id, subject_id, teacher_id, created_by)
SELECT w.t - j.d, coalesce((w.n + j.s)::time,'07:00'), coalesce((w.n + j.e)::time,'08:30'),
       pg_temp.cls(j.c), pg_temp.sub(j.m), pg_temp.tch(j.g), pg_temp.usr('admin')
FROM j CROSS JOIN w ORDER BY j.id;

-- Riwayat: 9 hari sekolah terakhir sebelum H-8 dan 3 hari dari bulan sebelumnya.
CREATE TEMP TABLE h AS
SELECT d, row_number() OVER (ORDER BY d DESC) AS rn FROM (
  (SELECT t - g AS d FROM w, generate_series(9,30) g WHERE extract(isodow FROM t - g) < 7 ORDER BY 1 DESC LIMIT 9)
  UNION ALL
  (SELECT t - g FROM w, generate_series(35,45) g WHERE extract(isodow FROM t - g) < 7 ORDER BY 1 DESC LIMIT 3)) x;
INSERT INTO schedules (date, start_time, end_time, class_id, subject_id, teacher_id, created_by)
SELECT h.d, '07:00', '08:30', pg_temp.cls(v.c), pg_temp.sub(v.m), pg_temp.tch(v.g), pg_temp.usr('admin')
FROM h CROSS JOIN (VALUES (1,1,'MTK'),(2,2,'BIN'),(3,4,'IPA')) v(c,g,m) ORDER BY h.d, v.c;

-- Kehadiran guru. Slot 1-4 sengaja kosong: itu yang diuji.
INSERT INTO teacher_attendances (schedule_id, scheduled_teacher_id, status, confirmed_teacher_id, confirmation_method, confirmed_at, generated_by_user_id, generated_by_role)
SELECT s.id, s.teacher_id,
       CASE WHEN s.id IN (5,9) THEN 'guru_pengganti' WHEN s.id IN (10,11,12) THEN 'tidak_hadir' ELSE 'hadir' END,
       CASE WHEN s.id IN (5,9) THEN pg_temp.tch(3) WHEN s.id NOT IN (10,11,12) THEN s.teacher_id END,
       CASE WHEN s.id NOT IN (10,11,12) THEN 'qr_scan' END,
       CASE WHEN s.id NOT IN (10,11,12) THEN s.date + s.start_time + interval '5 min' END,
       CASE WHEN s.id NOT IN (10,11,12) THEN c.wali_kelas_user_id END,
       CASE WHEN s.id NOT IN (10,11,12) THEN 'wali_kelas' END
FROM schedules s JOIN classes c ON c.id = s.class_id WHERE s.id > 4;

-- Absensi siswa: jadwal kemarin dan riwayat.
CREATE TEMP TABLE al (email text, days int);
INSERT INTO al VALUES ('siswa.i',3),('siswa.j',5),('siswa.k',9),('siswa.l',3),('siswa.m',5),('siswa.q',2);
INSERT INTO student_attendances (schedule_id, student_id, class_id, academic_year_id, status, source, created_by, updated_by)
SELECT s.id, st.id, s.class_id, c.academic_year_id,
       CASE WHEN h.rn <= al.days THEN 'alpha'
            WHEN u.email = 'siswa.b@uji.local' AND (h.rn = 4 OR s.id = 7) THEN 'izin'
            WHEN u.email = 'siswa.c@uji.local' AND h.rn = 6 THEN 'sakit'
            WHEN u.email = 'siswa.e@uji.local' AND h.rn = 7 THEN 'dispensasi'
            ELSE 'hadir' END,
       'manual_guru', t.user_id, t.user_id
FROM schedules s JOIN classes c ON c.id = s.class_id
JOIN teacher_attendances ta ON ta.schedule_id = s.id JOIN teachers t ON t.id = ta.confirmed_teacher_id
JOIN students st ON st.class_id = s.class_id JOIN users u ON u.id = st.user_id
LEFT JOIN h ON h.d = s.date LEFT JOIN al ON al.email||'@uji.local' = u.email
WHERE s.id IN (7,8,9) OR s.id > 12;

INSERT INTO alpha_daily_summaries (student_id, date, academic_year_id, class_id, lesson_total, lesson_alpha, is_alpha)
SELECT sa.student_id, s.date, sa.academic_year_id, sa.class_id, count(*), count(*) FILTER (WHERE sa.status = 'alpha'),
       count(*) FILTER (WHERE sa.status = 'alpha') * 4 > count(*) * 3
FROM student_attendances sa JOIN schedules s ON s.id = sa.schedule_id GROUP BY 1,2,3,4;
INSERT INTO alpha_warning_logs (student_id, academic_year_id, threshold)
SELECT x.student_id, x.academic_year_id, th FROM (
  SELECT student_id, academic_year_id, count(*) AS n FROM alpha_daily_summaries WHERE is_alpha GROUP BY 1,2) x
CROSS JOIN unnest(ARRAY[3,5,9]) th WHERE x.n >= th;
INSERT INTO notifications (user_id, type, title, message, link_url, metadata, idempotency_key)
SELECT c.wali_kelas_user_id, 'ALPHA_WARNING', format('Peringatan Dini Alpha (%s Hari)', l.threshold),
       format('Siswa %s telah mencapai %s hari Alpha pada tahun ajaran aktif.', u.name, l.threshold),
       format('/attendance/class/%s?student_id=%s', c.id, st.id),
       jsonb_build_object('student_id',st.id,'class_id',c.id,'academic_year_id',l.academic_year_id,'threshold',l.threshold),
       format('alpha_warning:%s:%s:%s', st.id, l.academic_year_id, l.threshold)
FROM alpha_warning_logs l JOIN students st ON st.id = l.student_id JOIN users u ON u.id = st.user_id JOIN classes c ON c.id = st.class_id;

-- Jurnal: kosong pada 5 (T07-01), 6 (T07-04), 8 (T07-02); 9 diisi guru pengganti (T07-05).
INSERT INTO teaching_journals (schedule_id, materi, deskripsi_kegiatan, filled_at, filled_by_teacher_id)
SELECT s.id, 'Materi '||to_char(s.date,'DD-MM-YYYY'), 'Penjelasan materi, latihan soal, dan pembahasan.',
       s.date + s.end_time, ta.confirmed_teacher_id
FROM schedules s JOIN teacher_attendances ta ON ta.schedule_id = s.id WHERE s.id = 9 OR s.id > 12;

-- Izin/sakit: F dan G menunggu keputusan hari ini; H bebas untuk C04; F disetujui pada H-3 (T08-01).
INSERT INTO leave_requests (student_id, class_id, type, date, reason, evidence_file_url, status, reviewed_by, reviewed_at)
SELECT pg_temp.sis(v.e), pg_temp.cls(1), v.ty, w.t - v.d, v.r, '/uploads/uji-enjellina/bukti-izin.png', v.st,
       CASE WHEN v.st <> 'draft' THEN pg_temp.usr('wali1') END, CASE WHEN v.st <> 'draft' THEN now() - interval '3 days' END
FROM w CROSS JOIN (VALUES ('siswa.f','izin',0,'Acara keluarga','draft'), ('siswa.g','sakit',0,'Demam','draft'),
                          ('siswa.f','izin',3,'Mengurus dokumen','disetujui')) v(e,ty,d,r,st);

-- Kegiatan 1: hari ini (C04, T08-03). 2: H-3 terisi penuh (T08-01/02/05/06).
-- 3: hari ini, X Uji 2, O dan P kosong (T08-04, E08-F04; baris kosong tidak tampil pada kegiatan lampau). 4: kemarin, X Uji 1, kosong (isi lalu koreksi).
INSERT INTO school_activities (date, name, start_time, end_time, created_by)
SELECT w.t - v.d, v.nm, coalesce((w.n + v.s)::time,'09:00'), coalesce((w.n + v.e)::time,'11:00'), pg_temp.usr('admin')
FROM w CROSS JOIN (VALUES (1,0,'Class Meeting','190 min'::interval,'230 min'::interval), (2,3,'Lomba Kebersihan',NULL,NULL),
                          (3,0,'Latihan Upacara','190 min','230 min'), (4,1,'Kerja Bakti',NULL,NULL)) v(o,d,nm,s,e) ORDER BY v.o;
INSERT INTO school_activity_classes VALUES (1,pg_temp.cls(1)),(1,pg_temp.cls(3)),(2,pg_temp.cls(1)),(2,pg_temp.cls(2)),(3,pg_temp.cls(2)),(4,pg_temp.cls(1));
INSERT INTO activity_attendances (student_id, status, source, recorded_by, school_activity_id, class_id, correction_reason)
SELECT st.id,
       CASE u.email WHEN 'siswa.f@uji.local' THEN 'izin' WHEN 'siswa.d@uji.local' THEN 'alpha' WHEN 'siswa.n@uji.local' THEN 'sakit' ELSE 'hadir' END,
       CASE u.email WHEN 'siswa.f@uji.local' THEN 'auto_from_leave_request' WHEN 'siswa.n@uji.local' THEN 'manual_correction' ELSE 'manual_wali_kelas' END,
       CASE WHEN u.email = 'siswa.n@uji.local' THEN pg_temp.usr('admin') ELSE c.wali_kelas_user_id END,
       ac.school_activity_id, c.id,
       CASE WHEN u.email = 'siswa.n@uji.local' THEN 'Surat sakit menyusul' END
FROM school_activity_classes ac JOIN classes c ON c.id = ac.class_id JOIN students st ON st.class_id = c.id JOIN users u ON u.id = st.user_id
WHERE ac.school_activity_id IN (2,3)
  AND NOT (ac.school_activity_id = 3 AND u.email IN ('siswa.o@uji.local','siswa.p@uji.local'));

-- Pemeriksaan mandiri: gagal di sini berarti seluruh seed dibatalkan.
DO $$ BEGIN
  ASSERT (SELECT max(id) FROM schedules) = 48, 'jumlah/ID jadwal berubah';
  ASSERT (SELECT array_agg(threshold::int ORDER BY threshold) FROM alpha_warning_logs WHERE student_id = pg_temp.sis('siswa.k')) = '{3,5,9}', 'ambang Alpha K';
  ASSERT (SELECT count(*) FROM alpha_daily_summaries WHERE is_alpha AND student_id = pg_temp.sis('siswa.q')) = 2, 'Q harus 2 hari Alpha';
  ASSERT (SELECT count(DISTINCT date_trunc('month', date)) FROM schedules) >= 2, 'riwayat harus mencakup dua bulan';
  ASSERT (SELECT count(*) FROM activity_attendances WHERE school_activity_id = 3) = 4, 'kegiatan 3 harus menyisakan dua baris kosong';
END $$;
COMMIT;

-- Dibaca uji.ps1 untuk membuat berkas impor C02 (kosong pada hari Minggu).
\pset format unaligned
\pset tuples_only on
SELECT 'IMPOR|'||(ARRAY['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'])[extract(isodow FROM t)::int]||'|'||to_char(n - interval '10 min','HH24:MI')||'|'||to_char(n + interval '180 min','HH24:MI')
FROM w WHERE extract(isodow FROM t) < 7;
