/**
 * Bagian PRD revisi yang menunggu backend (dispensasi, izin per jam, jam pulang, awal Semester 2, absensi lewat 7 hari).
 * Backend lama mengabaikan kolom baru tanpa menolak, jadi baru dinyalakan setelah backend mendukungnya.
 */
export const PRD_REVISI = import.meta.env.VITE_PRD_REVISI === "true";
