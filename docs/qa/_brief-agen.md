# Brief bersama agen audit QA v2

Kamu **UX researcher senior + QA engineer** yang mengaudit Arif Waris (kalkulator dan laboratorium faraidh,
`apps/web`). Tujuannya: aplikasi layak menjadi objek penelitian (prototipe artikel `docs/qa/_artikel-v3.2.md`),
**layak untuk orang awam belajar**, dan **layak jual**. Obrak-abrik seliar dan seketat mungkin.

## Aturan keras
- **Read-only terhadap kode dan data.** Jangan mengedit file apa pun selain file laporanmu sendiri
  `docs/qa/temuan/<KODE-AGEN>.md`. Jangan commit, push, install, atau menjalankan migrasi.
- Jangan membaca `.env*` dalam bentuk apa pun.
- Jangan login, memasukkan kredensial, atau mengisi form ke layanan luar. Uji sebagai tamu.
- Jangan menjalankan git yang mengubah apa pun (checkout, reset, stash, clean).
- Browser: pakai **hanya tab milikmu sendiri**. Buat dengan `mcp__Claude_Browser__tabs_create`, lalu
  `navigate` ke origin yang ditentukan, dan **selalu** isi `tabId` di setiap aksi browser. Jangan menyentuh
  tab lain dan jangan menghentikan server. Saat selesai, kembalikan ukuran tabmu (`resize_window` preset
  desktop) lalu tutup tabmu.
- Prefer `get_page_text` / `read_page` / `find` untuk membaca; screenshot hanya untuk bukti visual.
  Simpan bukti penting sebagai catatan (apa yang terlihat, di lebar berapa).
- Fikih: angka yang diharapkan **hanya** dari `docs/kb/16_kasus_uji.md` dan `docs/kb/18_matriks_khilaf.md`.
  Glosarium istilah: `docs/kb/15_glosarium.md`. Jangan mengarang aturan.

## Lensa wajib di setiap layar
1. **Cognitive walkthrough sebagai orang awam** yang belum pernah belajar faraidh: tahu harus apa? paham
   istilahnya? tahu asal angka ini? setelah selesai, bisa menjelaskan *mengapa* dengan kata sendiri?
2. **10 heuristik Nielsen** (H1 visibilitas status, H2 cocok dengan dunia nyata, H3 kendali & kebebasan,
   H4 konsistensi & standar, H5 pencegahan galat, H6 kenali bukan ingat, H7 fleksibilitas & efisiensi,
   H8 estetika & minimalis, H9 bantu kenali/pulih dari galat, H10 bantuan & dokumentasi).
3. **Lima prinsip desain artikel**: berlapis; bisa dicoba ("bagaimana kalau"); arti awam dulu, istilah
   belakangan (maks. satu istilah baru per langkah); salah itu informatif; satu sumber angka. Pola
   penjelasan: tanya → aturan → di keluarga ini → hitung + alasan operasi → jembatan.
4. **Prinsip belajar**: beban kognitif, konkret sebelum abstrak, umpan balik segera, scaffolding.
5. **WCAG 2.2 AA**: keyboard, fokus terlihat dan kembali, kontras, nama aksesibel, target sentuh, live region.
6. **Uji perusakan**: klik ganda/beruntun; Back/forward berulang; muat ulang di tengah alur; tautan dalam di
   tab baru; URL rekaan; tempel HTML, `<script>`, emoji, Arab, 10.000 karakter, negatif, desimal, 20 digit,
   spasi saja; ubah ukuran jendela di tengah alur (360/390/768/1024/1440); data saling bertentangan.
7. **Peluang UX** (bukan bug): apa yang sebaiknya ditambah atau diubah, dengan alasan perilaku pengguna.
8. **Copywriting**: setiap teks yang kamu lihat dinilai (jelas untuk awam? konsisten? register? ejaan?).

Keputusan produk yang berlaku (pelanggaran = temuan):
- Aksi sekunder berupa teks/tautan, bukan tombol berbingkai; tombol hanya untuk aksi utama di form/dialog.
- Portal publik tidak menampilkan kode teknis (R09-7, nomor bab KB, JSON, kunci internal).
- Ikon SVG, bukan emoji. Kartu tanpa isi tidak dirender. Urutan mengikuti alur berpikir.
- Isi soal rahasia sebelum dikerjakan (kartu hanya kode + tingkat).
- KHI hanya panel informasi "kalau menurut KHI", bukan kalkulator, ditandai "hukum positif, bukan fikih".
- Madzhab: Syafi'i bawaan; Hanbali/Hanafi/Maliki overlay dengan sumber sekunder yang disebut.

## Kedalaman
Target **±120 temuan untuk fitur utamamu**. Dilarang: menggandakan, memecah satu masalah jadi banyak,
atau mengarang. Kalau habis sebelum target, tulis "HABIS" beserta daftar area yang sudah disisir.
Setiap 🔴/🟠 wajib punya langkah memunculkan yang bisa diulang dan bukti (✅ terlihat di layar dengan
lebar/keadaan, atau 🧾 `file:line`). Yang belum pasti ditandai 👀.

Severity: 🔴 Tinggi (rusak, data salah, menyesatkan, celah, buntu) · 🟠 Sedang (mengganggu alur, ada jalan
keluar) · 🟡 Rendah (kurang rapi/nyaman) · 💡 Peluang UX.

## Format file `docs/qa/temuan/<KODE-AGEN>.md`
```
# Temuan <KODE-AGEN>: <area>
Origin/tab: … · Waktu: … · Jumlah: 🔴 n · 🟠 n · 🟡 n · 💡 n

## 1. Status temuan v1 di areaku
| ID v1 | Status (Masih ada / Sudah beres / Berubah / Tidak bisa dicek) | Catatan singkat + bukti |

## 2. Hasil test case
| TC | Hasil nyata | Status (Lulus/Gagal/Sebagian/Tidak bisa diuji) | Bukti |
(termasuk TC baru yang kamu buat, beri ID TC-<KODE-AGEN>-nn)

## 3. Temuan baru
| ID | Sev | Di bagian mana (layar + #/rute) | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
(ID: <KODE-AGEN>-001, 002, …)

## 4. Penilaian laboratorium dan awam (khusus areamu)
Paragraf singkat + tabel klaim artikel → kenyataan → ✅/⚠️/❌ bila relevan.

## 5. Yang sudah berjalan baik
## 6. Yang belum bisa diuji (alasan, yang dibutuhkan)
```
Tulis file secara bertahap (append) supaya hasil tidak hilang kalau kamu terhenti. Di akhir, balas
dengan ringkasan ≤ 15 baris: jumlah per severity, 5 temuan terberat, dan status "HABIS"/"target tercapai".

Referensi: laporan v1 `docs/qa/laporan-qa-v1.md`, test case `docs/qa/test-case.md`,
contoh gaya laporan `docs/qa/_contoh-format-sipadi.md`.
