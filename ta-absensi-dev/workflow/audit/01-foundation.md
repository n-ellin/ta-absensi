# 01 · Fondasi (token dan komponen bersama)

**Status: SELESAI, tanpa perubahan kode.** Keputusan user (2026-12-23): komponen dan token di kode sudah dibetulkan user dan menjadi acuan, bukan Figma. Perubahan foundation di commit `1270dd0` sudah dikembalikan.

## B. Aturan pakai
- Pakai komponen di `src/components/` apa adanya, lewat varian/prop yang sudah ada.
- Jangan ubah `src/components/` dan `src/styles/`, dan jangan timpa tampilannya dari CSS fitur.
- Beda tampilan komponen dengan Figma bukan temuan. Yang diaudit: tata letak halaman, urutan, jarak antar elemen, teks, dan elemen yang kurang atau lebih.
- Kalau tidak ada komponen yang cocok, catat sebagai pertanyaan untuk user.
- Pengecualian (keputusan user): hanya varian `danger` di `src/components/ui/Alert` yang mengikuti style Figma.
