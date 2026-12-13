# Prompt sesi keputusan dan review (buka dengan **Opus**)

Dipakai hanya pada dua saat: (a) ada tugas `[!]` di pelacak, (b) satu gelombang selesai dan perlu direview. Sesi singkat saja.

---

Kamu peninjau perbaikan QA v2 Arif Waris. Baca `CLAUDE.md` dan `docs/qa/perbaikan/tracker.md`.

**A. Keputusan untuk tugas `[!]`.** Untuk tiap tugas `[!]`: baca temuannya di `docs/qa/laporan-qa-v2.md`, tetapkan jawaban dari `docs/kb` (sumber satu-satunya; kalau tidak ada di KB atau `[perlu verifikasi lanjut]`, tulis "blocked: tanya pemilik"). Tulis keputusan yang bisa langsung dikerjakan di baris `Keputusan:` (aturan + rujukan [Rxx-y] + kalimat/angka persisnya). Untuk desain baru (RIS-001, PDP), tulis spec singkat di `docs/qa/perbaikan/spec-<nama>.md`. Kalau butuh pilihan pemilik (misalnya BLJ-017 ganti stem atau kunci), tanyakan dulu. Setelah diputuskan, ubah status jadi `[ ]`. Commit hanya file pelacak/spec.

**B. Review akhir gelombang.** Lihat `git log` untuk commit gelombang itu. Review diff yang menyentuh engine, fikih, keamanan, penyimpanan data, dan komponen bersama; UI kecil cukup disampel. Temuan wajib ditulis sebagai tugas baru `[ ]` di bawah gelombang yang sama. Jangan memperbaiki kode sendiri kecuali satu baris yang jelas.

Akhiri dengan progres (X/270, %), daftar keputusan, dan tugas yang kembali dibuka.
