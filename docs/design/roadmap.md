# Roadmap: urutan kerja dan posisi kita (2026-11-21)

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
| Jalur 8: KHI | **rencana + sumber siap (2026-11-23)**: `docs/superpowers/plans/2026-11-23-khi-jalur-8.md`; teks KHI terverifikasi dan temuan awal di `docs/kb-khi/`. Keputusan: KHI **sebelum G4**, pembanding = madzhab pilihan pengguna, panel informasi "kalau menurut KHI" (bukan kalkulator). Task 0–6 selesai (KB KHI, 11 catatan `packages/content/src/khi/`, `pilihCatatanKhi`, narasi `narasi.khi.*`, `PanelKhi` di Hasil); sisa Task 7 (materi) |

## Alur ke depan

```
SEKARANG
  ├─ [kamu] gabung PR #42 (G1) setelah ditinjau
  └─ [kamu] langkah dasbor G0 yang tersisa (mis. matikan login Email, K1)

G2  jenis soal latihan (B7, B8)         KODE SELESAI (PR #43)
    munasakhat, dzawil arham, mafqud, khuntsa, haml [SYF], haml [HNB], gharqa [SYF]; hero B8; KartuTebak dihapus; B10 otomatis lulus
    sisa: bandingkan layar dengan mockup (laptop + 375 px) begitu soal terbit; rapikan "Cara mengisi" ganda di gharqa;
          buang kunci diksi kartu tebak; [HNB] tilad–tharif belum punya tabel (perlu desain + mockup)

G3  data server + PDP dasar + soal buta  13–20 hari
    percobaan_soal + catat-percobaan + XP dari server; papan peringkat opt-in;
    kebijakan privasi + persetujuan; hapus/unduh akun; soal buta

   ── sejajar sepanjang jalan (berkas beda), urutan sesuai keputusan 2026-11-18, semua sebelum AMIN (G5) ──
      7  verifikasi madzhab   A1–A8 + B0–B5 SELESAI 2026-11-22 (A9–A10 ditutup di luar lingkup, pemilik 2026-11-22; laporan konten di
                              `docs/laporan-verifikasi-konten.md` menunggu persetujuan sebelum disunting di portal):
                              `spec-verifikasi-madzhab-dan-konten.md` (A: 10 butir madzhab, B: 6 butir konten, aturan delegasi agen)
      7b harta sebagian       SELESAI 2026-11-30 (KB 11.3/11.4 → engine → kartu sisa hak dan piutang di Hasil)
      8  KHI                  `docs/kb-khi/`, panel informasi (bukan ruleset); Task 0–6 SELESAI, sisa Task 7 (modul "Fikih dan KHI" + catatan penutup)
      KHI (8) dikerjakan **sebelum G4** (keputusan 2026-11-23, supaya materi lebih kaya); 7b sudah selesai

G4  lengkapi materi & latihan soal       kode 6–9 hari + konten tim keilmuan
    skema soal penalaran → soal bangkitan + katalog → soal kurasi

G5  AMIN (spec-amin.md, disetujui 11-26) syarat: kebijakan privasi sebut penyedia LLM,
                                         persetujuan terpisah, retensi log
G6  Ujian + keterlibatan                 12–18 hari, boleh sejajar G5
    Ujian → kolom benar → soal serupa → kemahiran → soal hari ini → level → profil

G7  kelas                                18–30 hari; syarat: DPIA, keputusan usia & region
    mode tugas → kelas inti → tugas otomatis → sesi langsung
G8  SaaS                                 20–30 hari; uji harga ke dosen dulu
    lembaga & monetisasi → alat ukur → ticketing → mode cerita AI
```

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

Dikerjakan berurutan:

1. **Perbaikan form ahli waris** (`docs/qa/audit-isian-dan-sinema-2026-12-23.md`, `mockup-isian-per-almarhum.html`).
   Kartu almarhum dirancang supaya nanti muat bagian opsional "Harta, utang, dan wasiat miliknya"; belum ditampilkan.
2. **Harta tiap almarhum di munasakhat**: hitungan, isian di kartu almarhum, Hasil dan narasi, lalu "sebagian sudah dibagi" untuk almarhum.
3. **Wasiat semisal bagian ahli waris** (*bi mitsli nashib*), satu penerima dulu. Perlu masuk KB dan matriks khilaf (Maliki berbeda), dan isian menanyakan apakah penerimanya ahli waris.

Ditunda: persetujuan wasiat per ahli waris (sebagian setuju, sebagian menolak); sementara tetap dipotong ke 1/3.

KB 12.5 baru dan `spec-harta-per-almarhum.md` ada di branch `claude/munasakhat-harta-per-almarhum`. **Jangan digabung ke `main` sebelum tahap 2 dikerjakan**, karena aplikasi belum mengikuti aturan barunya.
Selama menunggu: bila almarhum kedua punya utang atau wasiat, angka ahli warisnya bisa terlalu besar. Hasil harus memberi tahu batas ini dengan jelas.

## Ide fitur, belum dijadwalkan (dicatat 2026-12-13)

- **Ujian standar / sertifikasi faraidh** (ala TOEFL, dikeluarkan Arif Waris): menunjukkan tingkat pengguna (mis. dasar sampai lanjutan). Sertifikat hanya untuk penguasaan menyeluruh, bukan per bab.
- **Bagikan ala Strava**: kartu hasil soal (tingkat, waktu, rekor, nomor soal supaya teman bisa mencoba soal yang sama) sebagai gambar/stiker untuk Instagram Stories dan WhatsApp, plus widget profil untuk disematkan di web/blog. Hanya untuk profil publik.
- **Tantang teman**: konsep di `audit-halaman-latihan-2026-12-12.md` bagian 9; lencana "Penantang" sudah disiapkan.
- **Lencana dan kelas di profil**: sudah ada di mockup Latihan di balik saklar "Fitur menyusul".
