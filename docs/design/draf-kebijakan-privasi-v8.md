# Draf kebijakan privasi versi 8 dan syarat layanan (latihan per bab dan profil)

Status: **DRAF, perlu disetujui pemilik.** Teksnya belum dimasukkan ke diksi atau ke portal.

Pemicu: fitur T1–T8 (PR #88).
- Data baru yang disimpan: waktu aktif, sesi kuis, capaian bab, kecakapan, lencana, soal hari ini, dan identitas profil.
- Profil publik yang bisa dibuka siapa pun tanpa masuk, plus kartu bagikan.

Karena perubahannya bermakna, `VERSI_KEBIJAKAN_PRIVASI` naik **7 → 8**, sehingga semua pengguna diminta setuju ulang. Ini sesuai bagian "Perubahan kebijakan".

Cara memakai berkas ini:
- Hanya kunci yang berubah yang ditulis di sini. Kunci lain tetap sama.
- Teks yang ditambahkan ditandai **[BARU]**.
- Setelah disetujui, ganti teksnya lewat portal (Teks aplikasi), lalu naikkan konstanta versinya.

---

## Kebijakan privasi

### `privasi.dialog_ringkas`: ganti seluruhnya

> Progres belajar dan percobaan soalmu disimpan di akunmu supaya ikut ke perangkat lain. Kasus hitunganmu ikut tersimpan di akun. Namamu tidak tampil di papan peringkat kecuali kamu memilihnya, dan profilmu pribadi kecuali kamu sendiri menjadikannya publik. Bila kamu memakai AMIN (teman belajar AI), pertanyaanmu dikirim lewat layanan perantara AI ke penyedia model di luar negeri; bagian "AMIN" di kebijakan menjelaskannya. Kamu bisa mengunduh atau menghapus datamu kapan saja. Dengan setuju, kamu juga menerima syarat layanan.

### `privasi.data_isi`: ubah paragraf "Profil" dan "Belajar dan latihan"

> Profil: nama tampilan, pilihan ikut papan peringkat, pilihan menampilkan foto, dan zona waktu. **[BARU]** Bila kamu mengisinya: nama lengkap, nama pengguna, peran (misalnya pelajar atau dosen), institusi, dan bio singkat, serta pilihan menjadikan profil publik.
>
> Belajar dan latihan: pelajaran yang selesai, jawaban dan hasil latihan, setiap percobaan soal (jawaban yang kamu isi, hasilnya, dan waktu server saat kejadian), serta XP dan streak yang dihitung dari kegiatan itu. **[BARU]** Juga lama waktu aktif mengerjakan tiap soal (dihitung hanya saat halaman terbuka di layar), sesi dan jawaban kuis, soal yang dipilihkan sebagai Soal hari ini, serta ringkasan yang kami hitung dari kegiatan itu: tingkat tiap bab, kecakapan (kaidah, hisab, prosedur, kelancaran), rekor pribadi, dan lencana.

### `privasi.pakai_isi`: ubah paragraf kedua, lalu tambah satu paragraf baru sesudahnya

> Progres belajar, percobaan soal, XP, streak, **[BARU]** tingkat bab, kecakapan, rekor, dan lencana: dipakai untuk menyimpan kemajuanmu, menilai jawaban, menghitung XP, dan memilihkan soal berikutnya. Hanya terlihat olehmu, kecuali kamu menjadikan profil publik. Bila kamu ikut papan peringkat, pengguna lain melihat nama tampilan, XP, dan streak-mu (bukan jawaban atau riwayatmu).
>
> **[BARU]** Profil publik: bila kamu menyalakannya, **siapa pun yang tahu nama penggunamu, termasuk orang yang tidak punya akun**, bisa membuka halaman profilmu. Isinya: nama lengkap, nama pengguna, peran, institusi, bio, foto (hanya bila kamu memilih menampilkan foto), tanggal bergabung, tingkat tiap bab, kecakapan, rekor pribadi, dan lencana. Yang tidak pernah tampil: email, jawaban dan riwayat soalmu, waktu terakhir kamu berlatih, kasus hitunganmu, dan percakapan AMIN. Tautan profil bisa kamu bagikan; aplikasi pesan (misalnya WhatsApp) akan mengambil pratinjau berisi nama, peran, dan ringkasan capaianmu. Salinan atau tangkapan layar yang sudah diambil orang lain tidak bisa kami tarik kembali.
>
> **[BARU]** Angka gabungan lencana (misalnya "12% pelajar punya lencana ini") dihitung dari semua pengguna tanpa menyebut siapa pun.

### `privasi.tujuan_isi`: tambah dua butir sebelum paragraf "Dasar pemrosesannya…"

> **[BARU]** Menyusun rekap belajarmu: tingkat bab, kecakapan, rekor, lencana, dan Soal hari ini yang sesuai kemajuanmu.
>
> **[BARU]** Menampilkan profilmu kepada publik, hanya bila kamu menjadikannya publik.

Ubah kalimat dasar pemrosesan:

> Dasar pemrosesannya adalah persetujuanmu: saat pertama masuk, dan terpisah untuk papan peringkat, notifikasi, **profil publik**, serta untuk AMIN saat kamu memakainya. Kamu bisa menariknya kapan saja. Kami tidak menjual datamu dan tidak memakainya untuk iklan.

### `privasi.hak_isi`: ubah paragraf "Memperbaiki data" dan "Menarik persetujuan"

> Memperbaiki data: nama tampilan, **[BARU]** isian profil (nama lengkap, nama pengguna, peran, institusi, bio), dan pengaturan bisa kamu ubah sendiri di Profil; untuk data lain hubungi kontak di bawah.
>
> Menarik persetujuan: matikan papan peringkat, notifikasi, izin konteks AMIN, **[BARU]** atau profil publik di Profil kapan saja. Menarik persetujuan profil publik langsung membuat profilmu pribadi lagi. Menarik persetujuan kebijakan privasi berarti berhenti memakai akun; hapus akunmu bila ingin datamu ikut dihapus.

### `privasi.retensi_isi`: tambah satu paragraf sesudah paragraf "Saat kamu mematikan notifikasi…"

> **[BARU]** Saat kamu menjadikan profil pribadi lagi, halaman profilmu langsung tidak bisa dibuka orang lain. Pratinjau tautan yang sudah tersimpan di aplikasi pesan orang lain berada di luar kendali kami. Saat kamu memeriksa ketersediaan nama pengguna, kami mencatat waktu pemeriksaannya selama satu menit untuk membatasi penyalahgunaan, lalu catatan itu dihapus.

### `privasi.prosesor_isi`: ubah paragraf `{penyedia_web}`

> {penyedia_web}: menyajikan aplikasi web, **[BARU]** dan membuat halaman pratinjau serta gambar kartu profil publik saat tautan profilmu dibuka atau dibagikan.

### `privasi.keamanan_isi`: tambah di akhir paragraf pertama

> **[BARU]** Profil publik dibaca lewat satu jalur khusus yang hanya mengeluarkan kolom yang disebut di bagian "Bagaimana datamu dipakai"; profil yang pribadi dan nama pengguna yang tidak ada mendapat jawaban yang sama, supaya daftar pengguna tidak bisa ditebak.

---

## Syarat layanan

Versi syarat ikut naik bila konstantanya terpisah.

### `syarat.pilihan_isi`: ganti seluruhnya

> Ikut papan peringkat, menerima notifikasi, **[BARU]** dan menjadikan profil publik bersifat pilihan dan bisa kamu nyalakan atau matikan kapan saja di Profil. Penggunaannya tunduk pada kebijakan privasi. Mematikan fitur tidak menghapus data yang sudah diproses; pengelolaan data dijelaskan di kebijakan privasi, dan kamu bisa menghapus akun.
>
> **[BARU]** Bila profilmu publik, kamu bertanggung jawab atas isi yang kamu tulis sendiri (nama, institusi, bio). Lencana, tingkat, dan rekor adalah catatan belajar di aplikasi ini, bukan sertifikat, ijazah, atau pengakuan keahlian dari lembaga mana pun.

### `syarat.pemakaian_isi`: ubah kalimat tentang nama tampilan

> … memakai nama tampilan **[BARU]** atau nama pengguna yang menyesatkan, menyamar sebagai orang lain atau lembaga, atau berisi ujaran kebencian dan pelecehan; **[BARU]** menulis data pribadi orang lain di profil; …

Ubah juga kalimat tindakan atas pelanggaran:

> … mengganti nama tampilan **[BARU]** atau nama pengguna, menjadikan profil pribadi, membatasi fitur, …

---

## Hal yang perlu diputuskan pemilik

1. **Versi syarat.** Apakah syarat ikut naik versi dan ikut disetujui ulang? Usulan: ya, digabung dalam satu dialog persetujuan.
2. **Indeks mesin pencari.** Halaman profil publik saat ini tidak memasang `noindex`, jadi bisa muncul di Google. Usulan: pasang `noindex`, atau tulis terang di kebijakan bahwa profil bisa terindeks.
3. **Usia.** Profil publik untuk pengguna di bawah 18 tahun. Usulan: cukup dengan ketentuan usia yang sudah ada, tanpa pemeriksaan tambahan.
