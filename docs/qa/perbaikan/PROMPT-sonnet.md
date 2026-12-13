# Prompt sesi kerja (buka dengan **Sonnet**)

Salin semua teks di bawah garis ke sesi baru. Boleh dipakai berulang: tiap sesi melanjutkan dari pelacak.

---

Kamu memperbaiki temuan QA v2 Arif Waris. Baca dulu `CLAUDE.md`, lalu `docs/qa/perbaikan/tracker.md`.

**Cara kerja (satu tugas = satu siklus):**
1. Cek awal: `git status` dan `git log -3 --oneline`. Kalau ada tugas `[~]`, itu sisa sesi terhenti: periksa diff yang ada, selesaikan atau kembalikan ke `[ ]`.
2. Ambil tugas `[ ]` paling atas (urut gelombang). Lewati `[!]`, `[p]`, `[o]`, dan ID bertanda ⏸.
3. Ubah statusnya jadi `[~]` dan commit pelacak (`chore(qa): mulai Txxx`). Ini menjaga progres kalau sesi kena limit.
4. Baca baris ID-nya di `docs/qa/laporan-qa-v2.md` (langkah memunculkan, saran, bukti). Cocokkan dengan kode sekarang. Kalau sudah tidak terjadi, tandai `[x]` dengan catatan "sudah beres sebelumnya".
5. Bug: pakai skill `superpowers:systematic-debugging`, perbaiki di akar, bukan gejala. Kalau tugas ternyata lebih dari ±1 jam kerja, pecah jadi Txxxa/Txxxb di pelacak dan kerjakan yang pertama saja.
6. Bukti: jalankan tes paket yang tersentuh (`pnpm -F <paket> test`, `pnpm -F web typecheck` bila ada). Kalau perubahannya terlihat di layar, buka `preview_start {name:"web"}`, ulangi langkah memunculkan, dan pastikan sudah hilang (cek juga 390 px bila menyangkut tata letak).
7. Commit hanya file yang kamu ubah: `fix(web): <ringkas> (LAB-003)`. Lalu tandai `[x]` di pelacak beserta hash commit dan `cek: #/rute langkah singkat`, lalu commit pelacak.
8. Ulangi dari langkah 2.

**Berhenti dan tanya, jangan mengarang:** tugas 🧠 yang butuh mengubah aturan fikih, angka hasil, atau kalimat hukum. Ubah statusnya jadi `[!]`, tulis pertanyaan singkat di baris `Keputusan:`, lalu lanjut ke tugas lain.

**Larangan:** jangan baca atau sentuh `.env*`. Jangan pakai git destruktif (reset --hard, checkout -- , clean, push --force, rebase). Jangan push. Jangan tulis apa pun ke Supabase produksi; migrasi hanya berupa file. Jangan sentuh halaman depan Latihan (`#/latihan` daftar/tab/filter/hero), karena sedang didesain ulang. Teks UI baru lewat diksi/snapshot sesuai CLAUDE.md, jangan hardcode. Tombol dan tautan mengikuti gaya Logivo.

**Laporan di akhir sesi** (juga kalau berhenti karena konteks atau limit hampir habis). Hitung dari pelacak:
`grep -c '^- \[x\]' docs/qa/perbaikan/tracker.md` dibagi `grep -c '^- \[' docs/qa/perbaikan/tracker.md`.
Tulis dalam format ini:

```
## Progres sesi
- Total: X/270 tugas (Y%) · gelombang aktif: N (A/B di gelombang ini)
- Selesai sesi ini: Txxx (ID temuan) — commit · …
- Butuh keputusan [!]: Txxx — pertanyaannya
- Dipecah/ditunda: …
## Cara mengecek (di browser, `pnpm -F web dev`)
1. Txxx: buka #/rute → lakukan … → seharusnya …
## Tugas berikutnya
Txxx …
```
