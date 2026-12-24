import { useEffect, useId, useRef, useState } from "react";

/** Kamera pemindai QR. Pasang `readerId` pada elemen kosong yang selalu ada di halaman. */
export function useQrCamera(onDetected: (raw: string) => void) {
  const readerId = useId();
  const queue = useRef(Promise.resolve());
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [status, setStatus] = useState<"starting" | "active" | "denied" | "error">("starting");
  const [errorMsg, setErrorMsg] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let finish!: (value?: string) => void;
    const result = new Promise<string | undefined>((resolve) => {
      finish = resolve;
    });

    // Tunggu sesi sebelumnya berhenti sebelum memakai container yang sama.
    queue.current = queue.current.then(async () => {
      if (cancelled) return;
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        setErrorMsg("Browser tidak mendukung akses kamera atau halaman tidak dibuka lewat HTTPS/localhost.");
        return;
      }

      const container = document.getElementById(readerId);
      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
        if (cancelled) return;
        const scanner = new Html5Qrcode(readerId, {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });
        await scanner.start(
          { facingMode: facing },
          { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 },
          (decodedText) => {
            if (!cancelled && decodedText) finish(decodedText);
          },
          // Frame tanpa QR adalah kondisi normal.
          () => {},
        );
        if (!cancelled) setStatus("active");
        const decodedText = await result;
        await scanner.stop();
        if (!cancelled && decodedText) onDetected(decodedText);
      } catch (error) {
        const stream = container?.querySelector("video")?.srcObject;
        if (stream instanceof MediaStream) stream.getTracks().forEach((track) => track.stop());
        if (cancelled) return;
        if (/NotAllowedError|PermissionDeniedError|permission denied/i.test(String(error))) {
          setStatus("denied");
        } else {
          setStatus("error");
          setErrorMsg("Periksa koneksi dan pastikan kamera tersedia serta tidak dipakai aplikasi lain.");
        }
      }
    });

    return () => {
      cancelled = true;
      finish();
    };
  }, [facing, retryKey, onDetected, readerId]);

  return {
    readerId, status, errorMsg,
    // Status diubah bersamaan supaya container sudah tampil lagi saat kamera dimulai.
    retry: () => { setStatus("starting"); setRetryKey((k) => k + 1); },
    switchCamera: () => { setStatus("starting"); setFacing((f) => (f === "environment" ? "user" : "environment")); },
  };
}
