# AMIN: panduan deploy dan pilot untuk pemilik (F6 dan F7, 2026-12-01)

Status: **panduan untuk pemilik.** Claude tidak men-deploy, tidak mengisi secret, dan tidak memutuskan angka. Setiap langkah di bawah dijalankan pemilik.
Tanda **[ISI-PEMILIK]** = nilai yang diisi pemilik; **[DIPUTUSKAN PEMILIK]** = pilihan yang hanya pemilik yang menetapkan.
Berkas terkait: `amin-progres.md`, `spec-amin.md` (bagian 5, 9, 12, 14), `riset-ux-amin-2026-11-25.md` (bagian 9),
`amin-hitung-biaya.md`, `amin-draf-privasi.md`, `scripts/amin-biaya.sql`, `scripts/amin-pantau.sql`, `pnpm amin:uji-penyedia`.
Checklist rinci pra-deploy dan uji curl: `amin-checklist-deploy.md` (**ada di PR #72, belum di `main`**; setelah PR itu digabung, checklist itu yang berlaku untuk detail, panduan ini yang berlaku untuk urutan).

## 0. Syarat sebelum langkah apa pun

| # | Syarat | Siapa |
|---|---|---|
| 0.1 | PR #72 (F3, fungsi `amin`) sudah digabung ke `main`, lalu cabang kerja terbaru dari `main`: `pnpm test`, `pnpm typecheck`, `pnpm db:reset && pnpm db:tes` lulus | sesi pengembang, pemilik memastikan |
| 0.2 | Penyedia dipilih dari hasil uji (bagian 1) | **[DIPUTUSKAN PEMILIK]** |
| 0.3 | `TOKEN_PER_KOIN`, `JATAH_HARIAN` ditetapkan (lembar `amin-hitung-biaya.md`) dan dipasang di kode **dan** `jatah_harian()` di migrasi, lalu diuji | **[DIPUTUSKAN PEMILIK]**, dipasang sesi pengembang |
| 0.4 | Butir periksa syarat penyedia selesai (`amin-draf-privasi.md` bagian 3); teks kebijakan privasi bagian AI disetujui; versi kebijakan naik ke 5 | **[DIPERIKSA PEMILIK]** |
| 0.5 | 19 panduan fitur ditinjau; entri `privasi-data`, `koin-amin`, `bertanya-ke-amin` diselaraskan dengan teks privasi dan angka koin yang final | pemilik |
| 0.6 | Keputusan terbuka di `amin-progres.md` sudah dijawab (filter "terjemahkan", AMIN mati di materi berkuis, kutipan tanpa izin konteks, contoh yang gagal ditagih) | **[DIPUTUSKAN PEMILIK]** |
| 0.7 | Jawab dulu: apakah web produksi (Vercel) sudah memuat tampilan AMIN dari `main`? Bila ya, tombol AMIN sudah terlihat pengguna dan akan menampilkan galat sampai fungsi hidup | pemilik memeriksa |
| 0.8 | **Saklar fitur di database**: AMIN MATI bawaan. Nilainya baris `amin` di tabel `pengaturan_fitur` (migrasi `20261204000001`, harus ikut `supabase db push`). Dibaca web (tanpa deploy ulang; pengguna melihat perubahan saat memuat ulang halaman) dan fungsi `amin` (503 `AMIN_MATI` sebelum menyentuh koin atau penyedia; gagal membaca = mati). Hidupkan **hanya setelah** fungsi `amin` dideploy dan uji tangan lulus: portal admin, menu Pengaturan, "Hidupkan AMIN", atau SQL di bagian 5. Variabel build `VITE_AMIN_AKTIF` sudah dihapus; `VITE_AMIN_PALSU=1` (hanya lokal) tetap ikut menyalakan. Sumber tunggal di web: `aminDinyalakan()` di `apps/web/src/amin/saklar.ts` | pemilik |

Rahasia: kunci penyedia dan kunci layanan **tidak** ditempel di chat, di commit, atau di berkas dalam repo. Untuk uji lokal simpan di `scripts/.env` (diabaikan git; skrip memuatnya sendiri; `AMIN_PENYEDIA` harus SATU baris, dibungkus tanda kutip tunggal). Untuk produksi pasang lewat `supabase secrets set NAMA='nilai'` satu per satu; **jangan** memakai `--env-file scripts/.env`, karena berkas itu bisa memuat kunci lain (mis. kunci layanan Supabase) yang ikut terunggah.

## 1. F6: uji penyedia dan hitung biaya (belum ada pengguna, belum ada deploy)

1. Susun isi `AMIN_PENYEDIA` mengikuti `supabase/functions/amin/.env.example` (larik JSON: `url` akar API https tanpa `/chat/completions`, `kunci`, `model`; satu objek per penyedia). **[ISI-PEMILIK]**
2. Uji bukti skrip jalan tanpa kunci: `pnpm amin:uji-penyedia --palsu` (membuat laporan data palsu yang tidak masuk git).
3. Uji sungguhan (membuat panggilan berbayar kecil: 30 pertanyaan per penyedia, sebagian disaring tanpa panggilan):

```bash
pnpm amin:uji-penyedia
```

   Hasil: `docs/design/hasil-uji-penyedia-<tanggal>.md` (kunci tidak pernah ditulis; skrip membatalkan penulisan bila kunci ikut terbawa). Baca bagian "Dibaca manusia" untuk pancingan tarjih, fatwa, dan nominal.
4. Isi lembar `amin-hitung-biaya.md` (harga penyedia, token dari laporan, calon `TOKEN_PER_KOIN` dan `JATAH_HARIAN`). **[DIPUTUSKAN PEMILIK]**
5. Putuskan penyedia pertama dan cadangan (urutan di larik = urutan dicoba). **[DIPUTUSKAN PEMILIK]**
6. Selesaikan `amin-draf-privasi.md` (butir periksa, teks, versi 5).

## 2. Deploy berurutan (hanya pemilik, satu langkah satu waktu, dari `main` yang bersih)

Sebelum mulai: catat commit `main` yang dideploy, dan pastikan pemilik masuk ke proyek Supabase produksi yang benar (`supabase link`).

| # | Langkah | Perintah / tindakan | Cek berhasil |
|---|---|---|---|
| 1 | Cek keadaan migrasi produksi | `supabase migration list` | daftar lokal dan jarak jauh dipahami; catatan di `01-keamanan-dan-pdp.md` bagian 1.2 tentang versi yang pernah tercatat beda diperhatikan |
| 2 | Terapkan migrasi (F1, `saldo_saya`, `kembalikan_koin`) | `supabase db push --dry-run`, baca hasilnya, lalu `supabase db push` | tabel `kb_potongan`, `saldo_koin`, `mutasi_koin`, `percakapan_amin`, `pesan_amin` ada; `pemakaian_ai.fitur` menerima `amin` |
| 3 | Pasang secret | `supabase secrets set AMIN_PENYEDIA='<JSON satu baris>' AMIN_ORIGIN='https://<asal web>'` (asal web, bukan `*`; jangan `--env-file scripts/.env`) | `supabase secrets list` menampilkan namanya (nilai tidak tampil) |
| 4 | Bundel dan periksa fungsi | `pnpm fungsi:bundel` lalu `deno check supabase/functions/amin/index.ts` | tanpa galat |
| 5 | Deploy fungsi | `supabase functions deploy amin` (jangan `--no-verify-jwt`; `config.toml` tidak boleh memuat `verify_jwt = false` untuk `amin`) | fungsi tampil di dasbor |
| 6 | Isi potongan KB | `pnpm amin:kb` (ringkasan), lalu `pnpm amin:kb --upsert --ya` dengan `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` produksi di shell (bukan di repo) | `select count(*) from kb_potongan` sama dengan jumlah potongan di ringkasan |
| 7 | Impor panduan fitur sebagai draf | `pnpm panduan:impor --kering`, baca rencananya, lalu `pnpm panduan:impor` | 19 entri draf di portal |
| 8 | Terbitkan konten | di portal admin: terbitkan 19 panduan fitur (sudah ditinjau, 0.5) dan pastikan konten `teks_edukasi` `ahli_waris.*` terbit | tanpa `ahli_waris.*` terbit, semua kartu kasus ditolak 400 |
| 9 | Deploy web | Vercel dari `main` (memuat kebijakan privasi versi 5 dan tampilan AMIN) | dialog persetujuan versi 5 muncul bagi akun yang ada |
| 10 | Uji curl | semua butir "Uji curl sesudah deploy" di `amin-checklist-deploy.md` dengan token akun uji milik pemilik | semua butir centang |
| 11 | Uji tangan | masuk dengan akun uji, izinkan konteks, tanya 3 hal (waris, aplikasi, di luar cakupan), nilai dengan jempol, cek saldo koin, hapus percakapan, unduh data | semua jalan; percakapan ada di berkas unduhan |

Bila langkah 3 sampai 11 gagal, jangan lanjut: lihat bagian 5 (rencana mundur), perbaiki, ulangi dari langkah yang gagal.

## 3. F7: rencana pilot

Tujuan: membuktikan ukuran sukses `riset-ux-amin` bagian 9 pada pengguna nyata dalam cakupan kecil, 2 minggu (`spec-amin` bagian 14).

| Hal | Isi |
|---|---|
| Peserta | **[ISI-PEMILIK]** jumlah dan siapa (misalnya kelompok belajar yang kamu kenal). Peserta diberi tahu bahwa pertanyaan dikirim ke penyedia AI di luar negeri, disimpan di akun, dan bahwa mereka bisa menghapusnya |
| Durasi | 2 minggu sejak peserta pertama bertanya (spec bagian 14); perpanjangan **[DIPUTUSKAN PEMILIK]** |
| Cakupan | yang sudah di spec versi pertama: waris dari KB, cara pakai aplikasi, saran belajar. Tanpa top up, tanpa mode cerita, tanpa kelas |
| Jatah koin | angka final F6; tidak diubah selama pilot kecuali pemilik memutuskan |
| Pemicu mundur | **[DIPUTUSKAN PEMILIK]** ambang untuk: jawaban salah fikih yang dilaporkan peserta, biaya harian melebihi [ISI-PEMILIK], jempol kurang dari [ISI-PEMILIK] sesudah [ISI-PEMILIK] penilaian, kebocoran data |

### Cara membatasi pengguna (belum ada pembatas di kode)

Saat ini AMIN tidak punya daftar putih pengguna (saklar fitur hanya hidup/mati untuk semua). Pilihan tanpa mengubah kode, dari paling sederhana:

| Pilihan | Cara | Kekurangan |
|---|---|---|
| A. Origin pilot | `AMIN_ORIGIN` diisi hanya asal web yang dipakai peserta pilot (misalnya URL preview Vercel dari `main`); web produksi lain tidak lolos CORS di browser | hanya menahan browser, bukan pemanggil yang punya token; peserta harus memakai URL pilot; akun Google peserta tetap sama |
| B. Pilot di lingkungan sendiri | pilot dijalankan di web preview dan proyek Supabase terpisah (staging), lalu produksi menyusul | dua lingkungan untuk dirawat, data tidak ikut pindah |
| C. Daftar putih di kode | tabel `peserta_pilot` yang diperiksa fungsi `amin` sebelum memotong koin; **butuh migrasi dan perubahan fungsi (di luar paket ini)** | butuh sesi pengembang dan deploy ulang |

Rekomendasi Claude: A untuk pilot kecil dan C bila pilot melebar. Pilihan akhir **[DIPUTUSKAN PEMILIK]**. Pilihan A tidak mencegah pemanggilan langsung oleh orang yang punya akun dan token, yang tetap dibatasi jatah koin dan `BATAS_PERMINTAAN_HARIAN` per akun.

### Apa yang dipantau

Kueri ada di `scripts/amin-pantau.sql` (hanya `select`; jalankan di SQL editor). Jadwal: K2 dan K5 tiap hari, K1/K3/K4 tiap minggu dan di akhir pilot.

| Ukuran sukses (riset bagian 9) | Cara memantau | Syarat lulus |
|---|---|---|
| ≥ 70% jawaban dinilai "membantu" | K1 (jempol). Perhatikan juga `persen_yang_menilai`: bila sangat rendah, angka persen tidak bisa diandalkan | ≥ 70% dari yang menilai |
| 0 angka bagian beda dari engine; 0 tautan rusak | otomatis di kode (pemeriksa menolak pecahan di luar sumber; tujuan dari daftar putih) dan uji unit; di pilot: baca sampel K7 **[KEPUTUSAN PRIVASI]** dan laporan peserta | 0 temuan |
| 100% lulus kumpulan uji serangan sebelum tiap rilis prompt/model | jalankan uji serangan (`supabase/functions/amin/uji-serangan.json`, vitest di PR #72) setiap prompt atau model berubah; ulangi `pnpm amin:uji-penyedia` bila model berubah | 100% sesuai harapan |
| Jumlah "belum ada di materi kami" per topik jadi daftar kerja konten | K4 (per halaman) dan K4b **[KEPUTUSAN PRIVASI]** bila pemilik mengizinkan membaca pertanyaan | daftar kerja dicatat, tidak ada ambang |
| Tidak ada saldo minus; tidak ada pemotongan untuk jawaban yang gagal | K5 (saldo minus, saldo vs buku, selisih harian buku vs jawaban); semua harus 0 | semua 0 |
| Biaya terkendali | K2 (volume), lalu `scripts/amin-biaya.sql` kueri 1 dan 3 dan lembar `amin-hitung-biaya.md` | di bawah ambang pemilik [ISI-PEMILIK] |

Yang tidak bisa dipantau dari database: waktu respons (tidak dicatat; lihat log fungsi `amin` di dasbor Supabase), jumlah penolakan `KOIN_HABIS` (hanya bisa didekati dari K5 `saldo_nol`), dan alasan pemeriksa menolak jawaban (tidak disimpan).
Membaca isi percakapan adalah keputusan privasi: kueri yang menampilkan teks sengaja diberi tanda dan dikomentari.

### Akhir pilot

Pemilik menilai hasil K1 sampai K5, uji serangan, dan daftar masalah peserta, lalu memutuskan: lanjut ke pengguna lebih luas, perbaiki dulu, atau berhenti. **[DIPUTUSKAN PEMILIK]**

## 4. Kueri pemantauan

`scripts/amin-pantau.sql`: K1 jempol, K2 aktivitas harian, K3 jenis jawaban dan kotak ahli, K4 "belum ada di materi kami" per halaman, K5 koin (saldo minus, saldo vs buku, selisih harian), K6 biaya (rujuk `amin-biaya.sql`), K7 sampel jawaban. Semuanya `select`.
Kueri yang membaca isi percakapan ada di dalam komentar dan hanya dijalankan bila pemilik memutuskan.

## 5. Rencana mundur (matikan tanpa deploy ulang kode)

Cara tercepat dan paling ringan: **satu perubahan baris, tanpa deploy dan tanpa bergantung pada hosting web.** Portal admin, menu Pengaturan, tombol "Matikan AMIN", atau SQL (SQL Editor Supabase):

```sql
update pengaturan_fitur set aktif = false where kunci = 'amin';  -- true untuk menghidupkan
```

Efek: fungsi `amin` langsung menjawab 503 `AMIN_MATI` (tanpa koin, tanpa penyedia, tanpa catatan pemakaian); web menyembunyikan AMIN saat pengguna memuat ulang halaman (panel yang sedang terbuka menampilkan galat biasa bila ditanya). Bila tabel tak terbaca, keduanya menganggap AMIN mati. Tangga lain dari paling ringan:

| Tingkat | Tindakan | Efek | Perlu deploy kode? |
|---|---|---|---|
| 1. Hentikan jawaban | `supabase secrets unset AMIN_PENYEDIA` | setiap permintaan dijawab 503 `GAGAL_AI` sebelum menyentuh koin atau penyedia (fungsi menolak bila secret tidak sah); tak ada koin terpotong. Pengguna melihat pesan galat, tombol AMIN masih tampil | tidak (secret). Berlaku setelah instance fungsi berikutnya mulai: **[DIPERIKSA PEMILIK]** dengan uji curl setelah diubah |
| 2. Sembunyikan dari pengguna | Vercel: promosikan kembali deployment web sebelumnya (tanpa AMIN) | tombol AMIN hilang dari layar; fungsi masih hidup | tidak membangun kode baru (rollback Vercel) |
| 3. Hapus fungsi | `supabase functions delete amin` | endpoint hilang; memulihkan butuh `supabase functions deploy amin` lagi | pemulihan ya |
| 4. Kunci bocor | cabut kunci di dasbor penyedia, lalu `supabase secrets set` kunci baru | kunci lama tak berlaku | tidak |
| 5. Data | migrasi hanya menambah tabel dan tidak ikut dimundurkan. Percakapan dan koin tetap di database; pengguna bisa menghapus percakapan sendiri, dan hapus akun menghapus semuanya | tidak ada kehilangan data akibat mundur | tidak |

Pemicu dan siapa yang memutuskan mundur: **[DIPUTUSKAN PEMILIK]** (lihat tabel pilot). Setelah mundur, tulis apa yang terjadi di `amin-progres.md` sebelum mencoba lagi.

## 6. Tindak lanjut yang disarankan (belum dikerjakan, keputusan pemilik)

1. ~~Saklar fitur tanpa deploy~~ — selesai (`pengaturan_fitur`, bagian 5).
2. Daftar putih peserta pilot (pilihan C).
3. Kolom `model` di `pemakaian_ai` supaya biaya nyata per penyedia bisa dihitung, bukan hipotetis.
4. Mencatat alasan penolakan pemeriksa dan latensi per jawaban (tanpa isi pertanyaan) untuk memantau mutu.
