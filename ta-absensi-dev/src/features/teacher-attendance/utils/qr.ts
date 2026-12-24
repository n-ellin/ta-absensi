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
