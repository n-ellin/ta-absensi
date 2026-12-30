/** Muat pembuat QR lebih dulu, supaya masa berlaku 30 detik tidak terpakai untuk mengunduhnya. */
export async function loadQrEncoder() {
  const { QRCodeWriter, BarcodeFormat } = (await import("html5-qrcode/third_party/zxing-js.umd")) as unknown as {
    QRCodeWriter: new () => { encode(text: string, format: number, w: number, h: number, hints: Map<number, unknown>): {
      getWidth(): number; get(x: number, y: number): boolean;
    } };
    BarcodeFormat: { QR_CODE: number };
  };
  /** Satu path SVG berisi kotak-kotak QR. */
  return (text: string) => {
    const matrix = new QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 0, 0, new Map());
    const width = matrix.getWidth();
    const cells: string[] = [];
    for (let y = 0; y < width; y++) {
      for (let x = 0; x < width; x++) {
        if (matrix.get(x, y)) cells.push(`M${x} ${y}h1v1h-1z`);
      }
    }
    return { path: cells.join(""), width };
  };
}

type SavedQr = { scheduleId: number; token: string; code: string; end: number };

const qrKey = (userId?: number) => `teacher-qr:${userId}`;

/** Hapus QR yang habis masa berlakunya; yang masih berlaku dihapus tepat saat waktunya habis, di halaman mana pun. */
export function clearExpiredQr() {
  for (const key of Object.keys(localStorage).filter((k) => k.startsWith("teacher-qr:"))) {
    const left = JSON.parse(localStorage.getItem(key) ?? "null")?.end - Date.now();
    if (left > 0) setTimeout(clearExpiredQr, left);
    else localStorage.removeItem(key);
  }
}

/** QR yang masih berlaku disimpan per akun, supaya keluar dari halaman tidak membuat QR baru. */
export function saveQr(userId: number | undefined, qr: SavedQr) {
  localStorage.setItem(qrKey(userId), JSON.stringify(qr));
  clearExpiredQr();
}

export function loadSavedQr(userId: number | undefined, scheduleId: number): SavedQr | null {
  const saved: SavedQr | null = JSON.parse(localStorage.getItem(qrKey(userId)) ?? "null");
  if (saved && saved.scheduleId === scheduleId && saved.end > Date.now()) return saved;
  localStorage.removeItem(qrKey(userId));
  return null;
}
