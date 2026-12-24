/** Folder ./dummy masih ada atau sudah dihapus. Dipisah dari dummyData.ts supaya bisa dibaca tanpa memuat datanya. */
export const hasDummy = Object.keys(import.meta.glob("./dummy/index.ts")).length > 0;

export const USE_DUMMY = hasDummy && import.meta.env.VITE_USE_DUMMY === "true";
export const USE_DUMMY_ATTENDANCE = hasDummy && import.meta.env.VITE_USE_DUMMY_ATTENDANCE === "true";
