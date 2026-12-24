export const navigation = [
  { label: "Fitur", href: "#fitur" },
  { label: "Alur", href: "#alur" },
  { label: "Peran", href: "#peran" },
  { label: "Unduh", href: "#unduh" },
] as const;

export const hero = {
  title: "Absensi, kehadiran guru, dan jurnal mengajar. Satu sistem.",
  description:
    "Dari scan QR di kelas sampai rekap akhir semester, semuanya tercatat rapi dan mudah ditelusuri.",
  primaryCta: "Masuk ke Aplikasi",
  secondaryCta: "Lihat Cara Kerja",
} as const;

export const heroBadges = [
  "QR 30 detik",
  "Alpha 3 · 5 · 9",
  "Jurnal 23:59",
] as const;

export const headings = {
  problem: {
    kicker: "Kenapa E-Absensi",
    title: "Tiga catatan yang tercecer, kini jadi satu alur.",
    description: "Pilih tampilan untuk membandingkan cara lama dan cara baru.",
  },
  features: {
    kicker: "Fitur",
    title: "Semua kebutuhan kelas, dalam satu tempat.",
    description:
      "Setiap modul terhubung ke satu sumber data, tanpa input ganda.",
  },
  flow: {
    kicker: "Alur harian",
    title: "Dari jadwal sampai rekap dalam empat langkah.",
    description:
      "Setiap peran mengerjakan bagiannya, sisanya berjalan otomatis.",
  },
  roles: {
    kicker: "Peran",
    title: "7 peran, akses tergabung otomatis.",
    description:
      "Akun dengan lebih dari satu peran otomatis menggabungkan menunya, tanpa ganti akun.",
  },
  download: {
    kicker: "Platform",
    title: "Pakai di perangkat yang kamu punya.",
    description:
      "Buka lewat browser tanpa instalasi, atau pakai aplikasi Desktop dan Mobile.",
  },
} as const;

export const problem = {
  before: {
    label: "Sebelum",
    items: [
      {
        title: "Jurnal di Google Form",
        description: "Sekali kirim, tidak bisa dilihat ulang.",
      },
      {
        title: "Kehadiran guru tanpa bukti",
        description: "Tidak ada konfirmasi guru benar-benar ada di kelas.",
      },
      {
        title: "Data terpisah-pisah",
        description: "Absensi siswa, guru, dan jurnal ada di dokumen berbeda.",
      },
      {
        title: "Rekap manual",
        description: "Alpha dan kenaikan kelas dihitung satu per satu.",
      },
    ],
  },
  after: {
    label: "Sesudah",
    items: [
      {
        title: "Jurnal terhubung jadwal",
        description: "Riwayat tersimpan dan bisa diunduh PDF atau Excel.",
      },
      {
        title: "QR 30 detik",
        description: "Guru dan guru pengganti terkonfirmasi langsung di kelas.",
      },
      {
        title: "Satu alur kerja",
        description: "Scan QR membuka ceklis siswa, lalu jurnal.",
      },
      {
        title: "Rekap otomatis",
        description: "4 domain, peringatan Alpha, dan log audit.",
      },
    ],
  },
} as const;

export const features = [
  {
    id: "qr",
    size: 4,
    title: "Validasi QR 30 detik",
    description:
      "Guru dan guru pengganti terkonfirmasi lewat QR atau kode cadangan.",
  },
  {
    id: "alpha",
    size: 2,
    title: "Peringatan Alpha",
    description: "Wali Kelas diberi tahu otomatis di hari ke-3, 5, dan 9.",
  },
  {
    id: "absen",
    size: 3,
    title: "Ceklis siswa kilat",
    description:
      "Pilih Semua Hadir, lalu koreksi yang berbeda. Data izin dan sakit tetap aman.",
  },
  {
    id: "jurnal",
    size: 3,
    title: "Jurnal teraudit",
    description:
      "Terikat jadwal, batas pengisian 23:59, bisa diunduh PDF dan Excel.",
  },
  {
    id: "jadwal",
    size: 2,
    title: "Jadwal aSc Timetables",
    description: "Import Excel, cek bentrok, sinkron hari libur.",
  },
  {
    id: "rekap",
    size: 4,
    title: "Rekap 4 domain",
    description:
      "Absensi siswa, kehadiran guru, jurnal, dan kegiatan dalam satu Excel.",
  },
] as const;

/* Data contoh untuk kartu fitur, bukan data sekolah. */
export const journalSample = {
  lesson: "Pemrograman Web",
  meta: "XI RPL 1 · 07:00–08:30",
  status: "Terisi",
  material: "Dasar routing pada Laravel",
  trail: [
    { time: "08:42", text: "Diisi oleh guru mapel" },
    { time: "10:15", text: "Dikoreksi Admin: materi disesuaikan dengan modul" },
  ],
} as const;

export const importSample = [
  { slot: "Senin 07:00", detail: "X TKJ 1 · MTK-10", status: "Valid", tone: "ok" },
  { slot: "Senin 08:30", detail: "X TKJ 1 · BIN-10", status: "Valid", tone: "ok" },
  { slot: "Senin 08:30", detail: "Baris duplikat", status: "Dilewati", tone: "warn" },
  { slot: "Selasa 07:00", detail: "Guru tidak ditemukan", status: "Error", tone: "bad" },
] as const;

export const rekapSamples = [
  {
    label: "Absensi siswa",
    heads: ["Siswa", "Hadir", "Izin", "Sakit", "Alpha"],
    rows: [
      ["Siswa 01", "20", "0", "0", "0"],
      ["Siswa 02", "18", "1", "1", "0"],
      ["Siswa 03", "17", "0", "0", "3"],
    ],
  },
  {
    label: "Kehadiran guru",
    heads: ["Guru", "Kelas", "Status"],
    rows: [
      ["Guru 01", "XI RPL 1", "Hadir"],
      ["Guru 02", "XI RPL 2", "Hadir"],
      ["Guru 03", "X TKJ 1", "Hadir"],
    ],
  },
  {
    label: "Jurnal",
    heads: ["Guru", "Terisi", "Wajib diisi"],
    rows: [
      ["Guru 01", "24", "24"],
      ["Guru 02", "16", "18"],
      ["Guru 03", "19", "20"],
    ],
  },
  {
    label: "Kegiatan",
    heads: ["Kegiatan", "Peserta", "Hadir"],
    rows: [
      ["Upacara bendera", "36", "35"],
      ["Senam pagi", "36", "33"],
      ["Class meeting", "36", "36"],
    ],
  },
] as const;

export const steps = [
  {
    number: "01",
    title: "Siapkan jadwal",
    description:
      "Admin import pola jadwal mingguan dari aSc Timetables dan atur hari libur.",
  },
  {
    number: "02",
    title: "Scan QR di kelas",
    description:
      "Siswa Inti atau Wali Kelas membuka QR 30 detik, guru memindainya dari HP.",
  },
  {
    number: "03",
    title: "Ceklis dan jurnal",
    description:
      "Form ceklis terbuka otomatis, lalu isi jurnal sebelum pukul 23:59.",
  },
  {
    number: "04",
    title: "Pantau dan rekap",
    description:
      "Notifikasi Alpha, rekap 4 domain, dan ekspor laporan tersedia untuk pengelola.",
  },
] as const;

export const roles = [
  {
    id: "admin",
    name: "Admin",
    platform: "Web & Desktop",
    summary: "Mengelola seluruh data dan akses sekolah.",
    points: [
      "Kelola akun, peran, dan data master",
      "Import jadwal dan koreksi jurnal",
      "Akses eksklusif Log Aktivitas",
    ],
  },
  {
    id: "waka-kurikulum",
    name: "Waka Kurikulum",
    platform: "Web & Desktop",
    summary: "Mengatur akademik dan kenaikan kelas.",
    points: [
      "Ubah pola jadwal dan kegiatan",
      "Pantau kehadiran guru dan jurnal",
      "Menjalankan kenaikan kelas",
    ],
  },
  {
    id: "waka-kesiswaan",
    name: "Waka Kesiswaan",
    platform: "Web & Desktop",
    summary: "Memantau kesiswaan dari data absensi.",
    points: [
      "Pantau data siswa dan kelas",
      "Lihat bukti surat tatib dan dispensasi",
      "Rekap terpadu kesiswaan",
    ],
  },
  {
    id: "guru",
    name: "Guru Mapel",
    platform: "Web, Desktop & Mobile",
    summary: "Mengajar tanpa repot administrasi.",
    points: [
      "Scan QR, termasuk sebagai guru pengganti",
      "Ceklis absensi kelas",
      "Isi jurnal dan pantau jadwal",
    ],
  },
  {
    id: "wali-kelas",
    name: "Wali Kelas",
    platform: "Web, Desktop & Mobile",
    summary: "Menjaga kelas perwalian tetap terpantau.",
    points: [
      "Tinjau pengajuan izin dan sakit",
      "Generate QR kapan saja",
      "Terima peringatan Alpha dan atur Siswa Inti",
    ],
  },
  {
    id: "siswa-inti",
    name: "Siswa Inti",
    platform: "Web, Desktop & Mobile",
    summary: "Pengurus kelas yang membantu validasi guru.",
    points: [
      "Generate QR atau kode cadangan",
      "Unggah surat pulang tatib",
      "Unggah surat dispensasi kelas",
    ],
  },
  {
    id: "siswa",
    name: "Siswa",
    platform: "Web, Desktop & Mobile",
    summary: "Melihat jadwal dan riwayat kehadiran sendiri.",
    points: [
      "Pantau jadwal dan riwayat absensi",
      "Ajukan izin atau sakit sebelum 09.00",
      "Lampirkan bukti foto atau PDF",
    ],
  },
] as const;

export const platforms = [
  {
    label: "Semua 7 peran",
    title: "Aplikasi Web",
    description: "Akses penuh dari browser, tanpa instalasi.",
    action: "Buka Aplikasi Web",
  },
  {
    label: "Windows & macOS",
    title: "Aplikasi Desktop",
    description: "Optimal untuk ruang TU: kelola jadwal dan ekspor rekap.",
    action: "Unduh Desktop",
  },
  {
    label: "Android",
    title: "Aplikasi Mobile",
    description: "Scan QR guru, ceklis cepat di kelas, dan pengajuan izin.",
    action: "Unduh Mobile",
  },
] as const;

export const note =
  "Admin, Waka Kurikulum, dan Waka Kesiswaan tersedia di Web dan Desktop. Guru Mapel, Wali Kelas, Siswa Inti, dan Siswa bisa memakai Web, Desktop, maupun Mobile." as const;

export const footerCopy =
  "Sistem informasi absensi kelas, kehadiran guru, dan jurnal mengajar terpadu untuk SMK." as const;

export const columns = [
  {
    title: "Navigasi",
    links: [
      { label: "Fitur", href: "#fitur" },
      { label: "Alur", href: "#alur" },
      { label: "Peran", href: "#peran" },
      { label: "Unduh", href: "#unduh" },
    ],
  },
  {
    title: "Akses Aplikasi",
    links: [
      { label: "Masuk ke Web", to: "/login" },
      { label: "Daftar Akun", to: "/register" },
      { label: "Lupa Kata Sandi", to: "/forgot-password" },
    ],
  },
] as const;

export const copyright = [
  "© 2026 E-Absensi SMK. Sistem Informasi Absensi dan Jurnal Mengajar.",
  "Web, Desktop & Mobile",
] as const;
