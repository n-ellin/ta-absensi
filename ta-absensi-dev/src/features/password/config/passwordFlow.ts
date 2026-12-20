import type { PasswordFlow, PasswordFlowConfig } from "../interface";

export const PASSWORD_FLOW_STEPS = ["Surel", "Kode Verifikasi", "Sandi Baru"];

export const PASSWORD_FLOWS: Record<PasswordFlow, PasswordFlowConfig> = {
  forgot: {
    usesAccountEmail: false,
    paths: {
      start: "/forgot-password",
      verify: "/forgot-password/verify",
      newPassword: "/forgot-password/new-password",
    },
    exitPath: "/login",
    start: {
      title: "Lupa Kata Sandi",
      description:
        "Masukkan surel akun Anda untuk menerima kode verifikasi.",
      sentMessage:
        "Jika akun terdaftar, kode verifikasi telah dikirim ke surel tersebut. Periksa kotak masuk atau folder spam Anda.",
      backLabel: "Kembali ke Login",
    },
    success: {
      description: "Silakan masuk menggunakan kata sandi baru Anda.",
      buttonLabel: "Kembali ke Halaman Masuk",
    },
  },
  change: {
    usesAccountEmail: true,
    paths: {
      start: "/change-password",
      verify: "/change-password/verify",
      newPassword: "/change-password/new-password",
    },
    // TODO: arahkan ke Pengaturan Akun saat halamannya sudah ada. Sementara ke
    // "/dashboard" (tujuan sementara yang sama dengan useLogin).
    exitPath: "/dashboard",
    start: {
      title: "Ganti Kata Sandi",
      description:
        "Demi keamanan, kami akan mengirim kode verifikasi ke surel akun Anda:",
      sentMessage: "Kode verifikasi telah dikirimkan ke surel Anda.",
      backLabel: "Kembali",
    },
    success: {
      description: "Kata sandi berhasil diperbarui. Sesi pada perangkat lain telah diakhiri.",
      buttonLabel: "Selesai",
    },
  },
};

export const DEV_ACCOUNT_EMAIL = "guru.rpl@smk.belajar.id";
