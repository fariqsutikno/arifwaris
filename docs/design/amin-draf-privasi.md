# AMIN: draf teks kebijakan privasi bagian AI (2026-12-01)

> **STATUS 2026-12-01: sudah dipasang sebagai kebijakan versi 7** (versi di kode sudah 6, bukan 4, jadi naik ke 7). Teks final: `privasi.amin_*` di `apps/web/src/snapshot.json`, salinan baca di `draf-kebijakan-dan-syarat.md`. Keputusan pemilik: penyedia DeepSeek + "layanan perantara AI" tanpa nama router; transfer lintas negara dasar persetujuan; kalimat pelatihan = "kami meminta penyedia tidak memakai data untuk melatih, di luar kendali kami" (opt-out harus dilakukan pemilik di akun penyedia); koin tanpa angka, "gratis dengan jatah harian"; sorotan tetap terkirim tanpa izin konteks (ditulis di teks). Bagian di bawah = draf awal, riwayat saja.

> **DRAF UNTUK PEMILIK. Belum berlaku, belum dipasang di aplikasi.** Dibuat Claude supaya pemilik tinggal meninjau, mengisi, dan memutuskan.
> Bukan nasihat hukum: sebaiknya ditinjau penasihat hukum yang paham UU PDP sebelum dipasang.
> Teks di antara **[DIPERIKSA PEMILIK]** adalah klaim yang **belum boleh ditulis sebagai fakta** sebelum pemilik memeriksa syarat layanan penyedia.
> Teks di antara **[DIPUTUSKAN PEMILIK]** adalah pilihan yang hanya pemilik yang menetapkan.

Syarat spec-amin bagian 12: kebijakan menyebut penyedia AI, data yang dikirim, penyimpanan percakapan, dan koin; versi kebijakan naik
sehingga pengguna diminta menyetujui ulang. Tidak ada kode yang mengirim data pengguna ke penyedia boleh di-deploy sebelum itu selesai.
Selaras dengan `draf-kebijakan-dan-syarat.md` (kebijakan versi 4, kini 7) dan `rencana-implementasi-penilaian-kelas/01-keamanan-dan-pdp.md` (bagian 2.1, 2.5, 2.7).

## 1. Teks usulan: bagian baru "AMIN, teman belajar (AI)"

Letak: bagian baru sesudah "Untuk apa", sebelum "Berapa lama". Bahasa dibuat sederhana.

---

### AMIN, teman belajar (AI)

AMIN adalah teman belajar di dalam aplikasi. Kamu bisa bertanya soal waris, cara memakai aplikasi, atau saran belajar. AMIN dijalankan oleh layanan kecerdasan buatan (AI) milik pihak lain.
Jawaban AMIN bisa saja kurang tepat. AMIN bukan fatwa dan bukan nasihat hukum. Untuk kasus nyata, tanyakan ke ulama atau ahli yang berwenang.

**Apa yang kami kirim ke layanan AI.** Setiap kali kamu bertanya, kami mengirim:
- pertanyaan yang kamu ketik;
- teks yang kamu sorot di layar, bila kamu memakai "tanya soal ini" (paling banyak 500 karakter);
- beberapa potongan materi dan panduan aplikasi dari kami, supaya AMIN menjawab dari sumber kami;
- sampai 6 pesan terakhir di percakapan yang sama, supaya AMIN nyambung;
- bila kamu sudah mengizinkan "konteks halaman": judul halaman yang sedang kamu buka dan, bila kamu sedang melihat hasil hitungan, ringkasannya (madzhab, sebutan ahli waris seperti "istri" atau "anak laki-laki", jumlahnya, statusnya, dan bagiannya dalam pecahan, serta kode rujukan). **[DIPUTUSKAN PEMILIK: apakah teks sorotan tetap dikirim bila izin konteks tidak diberikan; saat ini kode mengirimnya.]**

**Apa yang tidak kami kirim.** Kami tidak mengirim nama atau email akunmu, foto, alamat IP, nomor akun, atau riwayat belajarmu. Ringkasan hasil hitungan memakai sebutan seperti "istri", bukan nama orang, dan tidak memuat jumlah harta.
Tetapi apa yang kamu ketik sendiri ikut terkirim. **Jangan menulis nama orang, alamat, nomor identitas, atau jumlah harta di pertanyaanmu.** Kami tidak bisa menyaring semuanya.

**Kepada siapa dikirim.** Pertanyaanmu diproses oleh **[DIISI PEMILIK: nama penyedia, misalnya DeepSeek dan/atau Qwen/Alibaba Cloud, sesuai yang benar-benar dipakai]**.
Penyedia ini bukan bagian dari kami. Kami hanya memakai layanan mereka untuk menjawab pertanyaanmu.

**Server di luar Indonesia.** Layanan AI ini memproses datamu di luar Indonesia, yaitu di **[DIPERIKSA PEMILIK: negara/wilayah tempat endpoint yang dipakai memproses data]**.
Artinya pertanyaanmu berpindah lintas negara. Kami memakai penyedia ini hanya dengan dasar yang diperbolehkan UU PDP: **[DIPUTUSKAN PEMILIK: pilih yang berlaku setelah diperiksa, yaitu (a) negara tujuan punya pelindungan setara, atau (b) ada perjanjian dengan penyedia yang mengikat soal pelindungan datamu, atau (c) kamu menyetujuinya saat mengizinkan AMIN]**.
Kami tetap bertanggung jawab atas pemrosesan ini.

**Dipakai melatih AI?** **[DIPERIKSA PEMILIK: tulis kalimat ini HANYA bila syarat layanan penyedia (versi API/bisnis, bukan aplikasi obrolan) menyatakan data yang dikirim lewat API tidak dipakai melatih model. Bila syaratnya berbeda atau tidak jelas, tulis apa adanya atau ganti penyedia.]**
Rancangan: "Kami memilih penyedia yang menyatakan data yang dikirim lewat layanan API tidak dipakai untuk melatih modelnya." Kami sendiri tidak melatih atau menyetel model AI memakai datamu.

**Berapa lama penyedia menyimpannya.** **[DIPERIKSA PEMILIK: lama penyedia menyimpan permintaan untuk keamanan atau pemantauan penyalahgunaan, sesuai syaratnya. Tulis angkanya, atau tulis "kami belum bisa memastikan".]**

**Percakapan yang kami simpan.** Pertanyaanmu dan jawaban AMIN kami simpan di akunmu supaya bisa kamu baca lagi di halaman Percakapan AMIN. Hanya kamu yang bisa melihatnya. Kami tidak menyimpan ringkasan hasil hitungan yang dikirim (hanya judul halamannya).
Percakapan disimpan selama akunmu ada **[DIPUTUSKAN PEMILIK: lamanya; rancangan di 01-keamanan-dan-pdp bagian 2.5 = selama akun ada]**. Kamu bisa menghapus satu percakapan kapan saja. Bila kamu menghapus akun, semua percakapan ikut terhapus. Percakapan ikut dalam berkas "Unduh dataku".
Catatan teknis pemakaian AI (waktu, jumlah token, berhasil atau tidak) kami simpan tanpa isi pertanyaan, selama **[DIPUTUSKAN PEMILIK: rancangan 1 tahun]**, untuk menghitung biaya dan menjaga layanan.
Kami tidak menyimpan atau membaca percakapanmu untuk tujuan lain, dan pengelola hanya membukanya bila perlu untuk keamanan, memperbaiki kesalahan, menanggapi permintaanmu, atau diwajibkan hukum.

**Koin AMIN.** Setiap jawaban memakai koin. Koin adalah kredit pemakaian di aplikasi ini, bukan uang: tidak bisa dipindah ke akun lain dan tidak bisa diuangkan. Kamu mendapat jatah koin gratis berkala **[DIPUTUSKAN PEMILIK: besar dan jadwal jatah; jangan ditulis sebelum diputuskan di F6]**. Kami mencatat saldo dan pemakaian koinmu. Saat ini belum ada pembelian koin; bila nanti ada, kebijakan ini diperbarui lebih dulu.

**Izin yang kamu pegang.** Izin "konteks halaman" bersifat pilihan dan bisa kamu cabut di Profil kapan saja. Tanpa izin itu, AMIN hanya menerima pertanyaan yang kamu ketik (dan sorotan, lihat butir di atas). Mencabut izin tidak menghapus percakapan lama; hapus percakapan atau akunmu bila ingin itu hilang.

---

## 2. Bagian lain di kebijakan yang jadi tidak benar bila AMIN aktif (harus diubah bersamaan)

| Bagian kebijakan versi 4 | Sekarang tertulis | Perubahan |
|---|---|---|
| Pihak yang memproses datamu | "Layanan AI (Google Gemini dan SumoPod): hanya dipanggil oleh penulis dan admin konten ... Data belajar dan percobaan soalmu tidak dikirim ke layanan AI." | Tetap benar untuk portal konten, tapi **tidak lagi benar secara umum**. Tambah satu butir: penyedia AI AMIN (nama [DIISI PEMILIK]), menerima pertanyaan dan konteks yang kamu kirim lewat AMIN. Ubah kalimat "tidak dikirim" menjadi "data belajar dan percobaan soalmu tidak dikirim, kecuali yang kamu ketik atau sorot sendiri di AMIN". |
| Data yang kami simpan | tidak ada percakapan dan koin | Tambah: "Percakapan AMIN: pertanyaanmu dan jawaban AMIN, serta penilaian jempolmu. Koin: saldo dan riwayat pemakaian koin." |
| Untuk apa | tidak ada AMIN | Tambah satu butir: "Menjawab pertanyaanmu lewat AMIN dan menghitung koin." Dasar: persetujuanmu (izin masuk dan izin konteks). |
| Yang tidak kami lakukan | "membagikannya ke pihak di luar daftar pemroses" | Tetap benar bila penyedia AI masuk daftar pemroses. |
| Berapa lama | tidak ada percakapan | Tambah retensi percakapan, koin, dan catatan pemakaian AI (bagian 1). |
| Di mana data disimpan | server Supabase di Mumbai | Tambah: pertanyaan AMIN diproses penyedia AI di [DIPERIKSA PEMILIK: negara]; transfer lintas negara (UU PDP). |
| Hakmu | unduh, hapus akun | Tambah: hapus percakapan satu per satu. Unduh data sudah memuat percakapan dan koin (`unduh_data_saya`). |
| Perubahan kebijakan | versi 4 | Naik ke versi 7 (versi kode sebelumnya sudah 6) (`VERSI_KEBIJAKAN_PRIVASI`): pengguna diminta menyetujui ulang. Izin `ai_konteks` tetap terpisah. |

Syarat layanan (bagian "Fitur pilihan" dan "Masa beta dan layanan berbayar") perlu satu paragraf: AMIN adalah alat belajar, bukan fatwa; jawaban bisa salah;
koin = kredit pemakaian, bukan uang; batas pemakaian harian; jangan memasukkan data pribadi orang lain; kami boleh membatasi AMIN. Isi dan angka batas **[DIPUTUSKAN PEMILIK]**.

Entri panduan fitur `privasi-data`, `koin-amin`, `bertanya-ke-amin` (di `konten/panduan-fitur.json`) harus diselaraskan dengan teks final **sesudah** pemilik menyetujui.
Dokumen ini tidak mengubahnya.

## 3. Butir periksa untuk pemilik (syarat penyedia; jangan dianggap benar sebelum dicek)

Lakukan untuk **setiap** penyedia yang akan dipakai (DeepSeek dan Qwen dicek sendiri-sendiri; pakai syarat untuk API/bisnis dan catat tanggal serta versi dokumennya).

| # | Periksa | DeepSeek | Qwen |
|---|---|---|---|
| 1 | Data yang dikirim lewat API **tidak dipakai melatih model**? (kutip pasal; ada tombol opt-out?) | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |
| 2 | Berapa lama permintaan dan jawaban disimpan di penyedia, dan untuk apa (keamanan, pemantauan penyalahgunaan)? | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |
| 3 | Di negara/wilayah mana endpoint yang kita pakai memproses data? (endpoint internasional vs daratan Tiongkok, bila ada pilihan) | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |
| 4 | Apakah ada perjanjian pemrosesan data atau klausul pelindungan data yang bisa kita pegang (dasar transfer lintas negara, UU PDP Pasal 56)? | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |
| 5 | Apakah ada pihak ketiga (sub-pemroses) yang ikut menerima data? | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |
| 6 | Apakah staf penyedia boleh membaca isi permintaan (tinjauan manusia)? | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |
| 7 | Bisakah kita meminta data kita dihapus di sisi penyedia, dan lewat apa? | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |
| 8 | Apakah penyedia memberi tahu bila ada kebocoran data, dan dalam berapa lama (bandingkan batas 3×24 jam di kebijakan kita)? | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |
| 9 | Apakah syarat penyedia melarang jenis konten atau pemakaian tertentu yang bisa mengenai kita (misalnya konten keagamaan, pemakaian oleh anak di bawah umur)? | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |
| 10 | Harga dan syarat tidak berubah sepihak tanpa pemberitahuan? (juga masuk lembar biaya) | [DIPERIKSA PEMILIK] | [DIPERIKSA PEMILIK] |

Bila jawaban nomor 1 atau 4 tidak memuaskan: tulis apa adanya di kebijakan, ganti penyedia, atau tunda AMIN. Jangan menulis "tidak dipakai melatih" tanpa bukti kutipan.

## 4. Keputusan untuk pemilik (ringkas)

1. Nama penyedia yang disebut di kebijakan (rekomendasi Claude: sebut nama, karena pengguna berhak tahu ke mana datanya pergi).
2. Dasar hukum transfer lintas negara: setara, perjanjian, atau persetujuan eksplisit (butir 3 dan 4 di atas menentukan pilihan yang jujur).
3. Apakah satu kalimat persetujuan ditampilkan sebelum pertanyaan pertama ("pertanyaanmu dikirim ke penyedia AI di luar negeri"), atau cukup lewat persetujuan kebijakan versi 5.
4. Apakah teks sorotan tetap dikirim tanpa izin konteks (keputusan terbuka di `amin-progres.md`).
5. Retensi percakapan (rancangan: selama akun ada) dan retensi `pemakaian_ai` (rancangan: 1 tahun).
6. Teks jatah koin: baru ditulis sesudah angka diputuskan (lembar `amin-hitung-biaya.md`).
7. Peninjauan oleh penasihat hukum PDP sebelum versi 5 dipasang.

## 5. Dasar pernyataan "apa yang dikirim" (untuk reviewer, supaya klaim bisa dicek ke kode)

| Klaim di teks | Dicek di |
|---|---|
| Nama, email, IP, nomor akun tidak dikirim | badan permintaan ke penyedia hanya berisi `model`, `messages`, `temperature`, `max_tokens`, `response_format` (`supabase/functions/amin/penyedia.ts`, PR #72) |
| Kartu memakai sebutan peran, bukan nama; nominal tidak dikirim | `bacaPermintaan` dan `peranSah` di `logika.ts` (nominal dibuang; peran di luar label konten ditolak 400) |
| Sampai 6 pesan terakhir dikirim | `RIWAYAT_PESAN_MAKS` di `logika.ts` |
| Sorotan maksimal 500 karakter | `KUTIPAN_MAKS` di `logika.ts` |
| Kartu lengkap tidak disimpan | spec-amin bagian 10 |
| Percakapan ikut unduh data dan hapus akun | migrasi `20261130000001_amin.sql` (`unduh_data_saya`, FK cascade) |

Verifikasi ulang butir ini saat F3 sudah di `main` dan sebelum teks final dipasang.
