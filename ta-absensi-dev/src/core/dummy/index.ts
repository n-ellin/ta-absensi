// Semua data contoh mode demo. Folder ini boleh dihapus utuh; lihat ../dummyData.ts.
export * from "./accounts";
export * from "./accountList";
export * from "./activityLogs";
export * from "./dashboard";
export * from "./masterData";
export * from "./migration";
export * from "./notifications";
export * from "./reporting";
export * from "./schedule";
export * from "./scheduleImport";
export * from "./studentAttendance";
export * from "./teacherAttendance";

// Gagal saat pemeriksaan tipe kalau isi folder ini tidak lagi cocok dengan yang dipakai aplikasi.
type Cocok<T extends import("../dummyData").Dummy> = T;
export type IsiDummy = Cocok<typeof import("./index")>;
