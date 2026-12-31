# Roadmap: urutan kerja dan posisi kita (diperbarui 2026-12-23)

Satu halaman untuk menjawab "lanjut, mana dulu?". Rincian tiap gelombang ada di
`rencana-implementasi-penilaian-kelas/00-induk.md` dan dokumen anaknya (01–07).

## Arti kode

| Kode | Artinya | Sumber |
|---|---|---|
| **A** | Revamp layar Hasil (hero, Bagikan, simpan otomatis, Pelajari) | `spec-hasil-revamp-dan-tabel-latihan.md` bagian A |
| **E1–E5** | Prasyarat engine untuk tabel latihan | spec tabel, bagian 4 |
| **B1–B10** | Tabel faraidh di Latihan (komponen, jenis soal, hero, verifikasi) | spec tabel |
| **G0–G8** | Gelombang kerja penilaian → kelas → SaaS | `00-induk.md` |
| **P0–P8** | Fase di spec model penilaian (isi fitur) | `spec-model-percobaan-dan-penilaian.md` |
| **K, T, PDP** | Temuan keamanan, arsitektur, UU PDP | `audit-arsitektur-kesiapan-kelas.md` |

## Posisi hari ini

| Selesai | Status |
|---|---|
| A (Hasil revamp) | selesai, di `main` |
| E1–E5 (engine) | selesai, di `main` |
| B1–B6, B9 (tabel soal biasa) + tinjauan visual | selesai, di `main` |
| G0 keamanan produksi | digabung ke `main` (`24c27e4`); satu langkah dasbor menunggu pemilik, lihat bawah |
| G1 fondasi penilaian | selesai, di `main` (PR #42, lewat #43) |
| Hasil + mode fokus (Langkah demi langkah, Teks \| Sinema) | selesai, di `main` (PR #35); kode fokus lama sudah dibuang |
| G2 jenis soal latihan | **kode selesai**, di `main` (PR #43); sisa: perbandingan layar dengan mockup dan soal terbit tim keilmuan |
| G3 data server + PDP + soal buta | **kode selesai, di `main`** (PR #45, #49, #50); belum di-deploy ke produksi, lihat "Langkah deploy G3" |
| Jalur 7: verifikasi madzhab [HNB]/[HNF]/[MLK] | **selesai (A1–A10, B0–B5)**; A9–A10 ditutup di luar lingkup. R14-10 ditinjau ulang 2026-11-30: [SYF] tetap sabq global, ditutup 2026-11-30 (3 contoh lintas shinf di Nihayat al-Mathlab) (`docs/rencana-verifikasi.md` butir 15). Sisa: laporan konten `docs/laporan-verifikasi-konten.md` menunggu persetujuan |
| Jalur 7b: harta sudah dibagi sebagian | **selesai (2026-11-30)**: KB 11.3/11.4 (R11-4, R11-5), engine `hitungSisaHak` dan `hitungPiutangAhliWaris`, `Kasus.sudahDiterima`, kartu sisa hak dan piutang di Hasil, jejak dan narasi; terverifikasi di layar laptop dan 375 px. Pintu wizard "sebagian" (T6) sengaja tidak dikerjakan. Spec: `spec-harta-sebagian.md` |
| Jalur 8: KHI | **isi selesai**: panel "Kalau menurut KHI" di Hasil dan pelajaran 15-4 "Fikih dan KHI" sudah di `main`. Panel informasi, bukan kalkulator. Sisa: tinjauan kalimat oleh tim keilmuan. Rencana: `docs/superpowers/plans/2026-11-23-khi-jalur-8.md` |

## Alur ke depan

Dikerjakan dari atas ke bawah. ✅ selesai · 🔵 sedang jalan · ⬜ belum mulai · ⏸ menunggu pemilik atau tim

| Urutan | Tahap | Status | Sisa atau langkah berikutnya |
|---|---|---|---|
| 1 | **Perbaikan QA v2** | 🔵 367 dari 414 (89%) | Belum di `main` (branch `qa-v2-perbaikan`). Sisa: 5 belum, 25 ditunda, 7 butuh keputusan, 10 tugas pemilik. Banyak yang ditunda karena menunggu branch `claude/saran-web-jurnal` digabung |
| 2 | **Gabung `saran-web-jurnal` dan QA v2 ke `main`** | ⬜ | Jurnal dulu, lalu QA v2; keduanya bentrok di beberapa berkas. Setelah itu kerjakan butir QA yang ditunda |
| 3 | **Perbaikan form ahli waris** | ⬜ audit dan mockup siap | Setelah nomor 2, karena QA v2 mengubah 16 berkas form yang sama |
| 4 | **Versi Arab dan poles kalimatnya** | ⬜ 21% teks terisi (802 dari 3.860) | Setelah nomor 3, supaya teks Indonesianya tidak berubah lagi. Paket terjemahan sudah ada di branch QA v2 |
| 5 | **Harta tiap almarhum** (munasakhat) | ⬜ KB dan spec siap di branch | Setelah nomor 4; teks barunya langsung dua bahasa |
| 6 | **Wasiat semisal bagian ahli waris** | ⬜ | Setelah nomor 5; masuk KB dulu |

Rincian nomor 3, 5, dan 6 ada di bagian "Form ahli waris, lalu harta tiap almarhum dan wasiat"; nomor 4 di bagian "Versi Arab".

### Jalur lain

Tidak masuk antrean di atas.

| Tahap | Status | Sisa atau langkah berikutnya |
|---|---|---|
| Jalur 8: **KHI** | ⏸ isi selesai | Tinjauan kalimat panel dan pelajaran 15-4 oleh tim keilmuan |
| Jalur 7: verifikasi madzhab | ⏸ selesai | Persetujuan `docs/laporan-verifikasi-konten.md` |
| G4: materi dan bank soal | 🔵 | 1,18 juta soal hitung sudah di produksi; soal pilihan ganda bank belum didorong. Isi pelajaran ditinjau tim |
| G5: **AMIN** | 🔵 sudah di produksi | Mutu jawaban belum sesuai harapan. Kumpulkan 15-20 contoh jawaban buruk, lalu perbaiki (`amin-progres.md`) |
| G6: ujian dan keterlibatan | 🔵 sebagian besar | Sudah di `main`: mode ujian kuis pilihan ganda, penguasaan per bab, soal hari ini (termasuk soal serupa), level, profil, lencana, riwayat, dan mode ujian **soal hitung** sepaket 1/3/5/10 soal dengan tenggat yang tetap berjalan walau halaman dimuat ulang atau ditutup (2026-12-31, tanpa mockup atas permintaan pemilik). Tryout dan ujian (soal hitung dan kuis) wajib masuk akun; waktu dan nilainya dipegang server, layarnya diawasi, dan ujian dihentikan pada pelanggaran kelima (spec `2026-12-31-ujian-dijaga-server-design.md`). Soal ujian teori (90 soal sementara, menunggu cek tim) dan kuncinya hanya di server; hasilnya tanpa soal yang salah (spec `2026-12-31-soal-ujian-rahasia-design.md`). Satu bab hanya diujikan sekali sehari, campuran juga. Belum: ujian teori ke streak/XP/capaian. Butir kecil lain dicocokkan dengan `05-ujian-dan-keterlibatan.md` |
| G7: **kelas** | ⬜ 18-30 hari | Syarat: DPIA, keputusan usia dan region |
| G8: SaaS | ⬜ 20-30 hari | Uji harga ke dosen dulu; mode cerita AI paling akhir |

### Arti tiap tahap

| Tahap | Kalau sudah jadi |
|---|---|
| G4 materi dan soal | Tiap bab punya pelajaran yang sudah ditinjau, soal hitung, dan soal konsep yang cukup |
| G5 AMIN | Pengguna bertanya "ini maksudnya apa?", dijawab benar, sesuai madzhab, dan bersumber |
| G6 ujian | Pengguna mengisi seluruh soal hitung tanpa bantuan, menekan Kirim, baru melihat nilai dan letak salahnya |
| G7 kelas | Dosen membuat kelas, mahasiswa gabung dengan kode, dosen memberi tugas dan melihat nilai |
| G8 SaaS | Kampus berlangganan: akun lembaga, paket dan batas, pembayaran, statistik, layanan keluhan. Bisa dilewati bila aplikasi tetap gratis |

G4 sampai G6 melengkapi belajar mandiri. G7 menambah dosen. G8 menjual G7, jadi menunggu kelas dipakai minimal satu dosen.

## Yang menunggu keputusanmu

1. ~~Pertanyaan spec bagian 8~~ semua diputuskan; **30** diputuskan 2026-11-22: Claude (opus) menulis draf pengecoh dan
   daftar kesalahan umum, tim keilmuan meninjau sebelum terbit. Gerbang G4 terbuka.
2. ~~Tab Khuntsa di mockup~~ selesai 2026-11-21 (KB 13c.4 X1); jenis soal khuntsa sudah ada.
3. **Kontak pengendali data + isi kebijakan privasi** (G3), dan apakah proyek `ap-south-1` = produksi (pindah region sebelum G7).
4. **Pilot kelas sebelum AMIN?** Demi kalender semester; biayanya AMIN mundur ±5–7 minggu.
5. ~~Siapa menulis pengecoh soal penalaran~~ (G4): Claude, lihat butir 1.
6. **Harga paket** (G8), setelah wawancara dosen/kaprodi.

## Pengingat untuk G7 (kelas)

Saat fitur kelas mulai dibangun, tambahkan bagian Kelas ke kebijakan privasi dan syarat layanan
(`draf-kebijakan-dan-syarat.md`, `syarat-layanan-draf.md`), dan catat data kelas di DPIA (keputusan 2026-11-22).
KHI tidak memengaruhi bagian ini: panel informasi tidak menyimpan data pengguna tambahan.

## Langkah deploy G3 (hanya pemilik; tidak otomatis)
1. Ambil cadangan produksi (migrasi `20261120000004` menghapus 129 entri `rujukan`; migrasi PDP mengosongkan pilihan peringkat semua pengguna).
2. `supabase db push` untuk migrasi `20261120000004` sampai `20261121000004`.
3. `pnpm fungsi:bundel`, lalu deploy edge function `catat-percobaan` dan `hapus-akun`. Sebelum itu klien hanya mengantre percobaan (XP belum muncul).
4. Isi lima tempat `[DIISI PEMILIK]` di teks kebijakan privasi (kontak pengendali data dan sebagainya).
Belum ada di G3: Poin XP otomatis dari jenis soal, soal bangkitan (G4), hapus akun untuk akun penulis, penyaringan soal buta menurut jenis.

## Hal kecil yang masih menggantung

- Sisa G2: bandingkan layar dengan mockup (laptop dan 375 px) begitu soal terbit; "Cara mengisi" ganda di gharqa; kunci diksi kartu tebak; [HNB] tilad-tharif belum punya tabel (perlu desain dan mockup).
- Dasbor Supabase: matikan login Email (K1).
- Label item "Ekspor" di menu Bagikan layar penuh pohon.
- Cabang `rencana/munasakhat-arham-gharqa` sudah digabung (PR #46, 2026-11-21); tabel latihan munasakhat tetap hanya untuk munasakhat biasa (kelompok gharqa/dzawil arham di rantai → TIDAK_DIDUKUNG, perlu desain + mockup).
- Indeks graphify diperbarui setelah `main` stabil dan di-push.
- Dua riset (pasar, UX kelas) sudah ada; angka pasar masih asumsi.

## Aturan urutan (ringkas)

1. Yang kerusakannya naik tiap hari (keamanan, PDP, kualitas data) → paling dulu.
2. Kontrak komponen dan modul penilaian → sebelum jenis soal berikutnya.
3. Format yang akan diisi banyak konten (format kasus soal, `IdSoal`, `bobotXp`) → final sebelum konten massal.
4. Fitur yang mengirim data ke pihak ketiga (AMIN) → setelah kebijakan privasi + persetujuan.
5. Kelas dan SaaS → setelah AMIN, kecuali pilot semester.

## Form ahli waris, lalu harta tiap almarhum dan wasiat (keputusan 2026-12-23)

Dikerjakan berurutan (versi Arab disisipkan di antara butir 1 dan 2):

1. **Perbaikan form ahli waris** (`docs/qa/audit-isian-dan-sinema-2026-12-23.md`, `mockup-isian-per-almarhum.html`).
   Kartu almarhum dirancang supaya nanti muat bagian opsional "Harta, utang, dan wasiat miliknya"; belum ditampilkan.
2. **Harta tiap almarhum di munasakhat**: hitungan, isian di kartu almarhum, Hasil dan narasi, lalu "sebagian sudah dibagi" untuk almarhum.
3. **Wasiat semisal bagian ahli waris** (*bi mitsli nashib*), satu penerima dulu. Perlu masuk KB dan matriks khilaf (Maliki berbeda), dan isian menanyakan apakah penerimanya ahli waris.

Ditunda: persetujuan wasiat per ahli waris (sebagian setuju, sebagian menolak); sementara tetap dipotong ke 1/3.

KB 12.5 baru dan `spec-harta-per-almarhum.md` ada di branch `claude/munasakhat-harta-per-almarhum`. **Jangan digabung ke `main` sebelum butir 2 (harta tiap almarhum) dikerjakan**, karena aplikasi belum mengikuti aturan barunya.
Selama menunggu: bila almarhum kedua punya utang atau wasiat, angka ahli warisnya bisa terlalu besar. Hasil harus memberi tahu batas ini dengan jelas.

## Versi Arab (keputusan 2026-12-23)

Terjemahan dikerjakan GPT lewat paket `docs/diksi-ar-kit/` di branch `qa-v2-perbaikan` (keputusan 2026-12-15).

1. Perbarui paket (`pnpm diksi-ar:paket`) setelah teks Indonesia stabil.
2. Terjemahkan bertahap: Lab Hitung, Hasil, dan penjelasannya; lalu Belajar dan Latihan; terakhir Profil, AMIN, dan privasi.
3. Impor (`pnpm diksi:ar-impor`), lalu poles: istilah sama di semua layar, tombol pendek, kalimat wajar dalam bahasa Arab.
4. Ditinjau orang yang paham bahasa Arab dan faraidh, terutama penjelasan hasil.
5. Cek tampilan kanan ke kiri di HP dan laptop: tanda baca dan susunan rupiah masih kacau (VIS-012, HSL-015).

Usulan, belum diputuskan: selama belum lengkap, pilihan العربية diberi label "sebagian" atau disembunyikan.

## Ide fitur, belum dijadwalkan (dicatat 2026-12-13)

- **Ujian standar / sertifikasi faraidh** (ala TOEFL, dikeluarkan Arif Waris): menunjukkan tingkat pengguna (mis. dasar sampai lanjutan). Sertifikat hanya untuk penguasaan menyeluruh, bukan per bab.
- **Bagikan ala Strava**: kartu hasil soal (tingkat, waktu, rekor, nomor soal supaya teman bisa mencoba soal yang sama) sebagai gambar/stiker untuk Instagram Stories dan WhatsApp, plus widget profil untuk disematkan di web/blog. Hanya untuk profil publik.
- **Tantang teman**: konsep di `audit-halaman-latihan-2026-12-12.md` bagian 9; lencana "Penantang" sudah disiapkan.
- **Lencana dan kelas di profil**: sudah ada di mockup Latihan di balik saklar "Fitur menyusul".
