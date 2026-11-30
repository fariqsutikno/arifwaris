# Prompt pilot: modul 1 (Dasar)

Tujuan pilot: menilai gaya, kedalaman, dan kepatuhan GPT sebelum menulis modul 2–15. Modul 1 berisi empat pelajaran
(`1-1-apa-itu-faraidh`, `1-2-harta-dibereskan-dulu`, `1-3-peta-besar`, `1-4-hibah-dan-harta-bersama`). Dua yang pertama
bertanda "(ada)" di kerangka (sudah terbit di aplikasi): isinya tetap ditulis ulang dengan format baru, slug tidak diganti.

## Tempel ke GPT / Codex di akar repo

> Baca `docs/materi-kit/SKILL.md` dan semua berkas yang ia minta, termasuk `docs/materi-kit/fakta-wajib-benar.md`.
> Lalu tulis modul 1 sesuai `docs/materi-kit/kerangka-kurikulum.md` ke `konten/materi/modul-01/`.
> Jalankan `pnpm materi:cek konten/materi/modul-01` sampai lolos, cocokkan tiap pelajaran dengan `daftar-periksa.md`
> dan `fakta-wajib-benar.md`, tulis `LAPORAN.md` modul itu, lalu berhenti. Jangan mengerjakan modul lain.

## Setelah selesai (Anda)

1. `pnpm materi:cek konten/materi/modul-01` hijau.
2. Baca satu pelajaran penuh (saran: 1-4, karena menyentuh wasiat dan hibah): gaya, runtut, tanpa hukum karangan.
3. Cocokkan dengan `fakta-wajib-benar.md` butir 1–5.
4. Bila pas: lanjut modul 2–15 bergelombang. Bila tidak: catat keluhan di `LAPORAN.md` dan ulang pilot.
5. `pnpm materi:impor` baru dijalankan setelah Anda puas (butuh `scripts/.env`).
