# Modul 1: laporan pilot

## Pelajaran

| Pelajaran | Status | Putaran | Rasa terakhir | Cek mesin berkas |
|---|---|---|---|---|
| 1-1-apa-itu-faraidh | ditahan G-KB/G-Revisi | 3 | setara contoh | 0 galat, 1 peringatan durasi |
| 1-2-harta-dibereskan-dulu | lolos-QA | 2 | setara contoh | 0 galat, 0 peringatan |
| 1-3-peta-besar | lolos-QA | 2 | setara contoh | 0 galat, 0 peringatan |
| 1-4-hibah-dan-harta-bersama | ditahan G-Luar | 2 | setara contoh | 2 galat R19-5; kedua QA bersih |

Draft PR: [#69](https://github.com/fariqsutikno/arifwaris/pull/69). Belum siap digabung.

Cabang: `materi/modul-01`, dasar `origin/main` sampai `66fe520`, dengan commit draf lama `ff19642` dipertahankan. Langkah 0 dicommit sebagai `1db59b3` sebelum siklus Penulis baru. Tidak ada soal paket ditulis (target modul 70, menunggu persetujuan materi). Dua atau tiga soal cek pemahaman dalam setiap pelajaran adalah bagian materi, bukan gelombang paket soal.

## Hasil QA

- Penulis, QA-1, QA-2 dijalankan sebagai sub-agen terpisah berkonteks bersih. Orkestrator menulis spec/status/log/laporan; tidak menulis atau memeriksa isi pelajaran.
- Rata-rata 2,25 putaran: 3/2/2/2. QA-1 menemukan 10 WAJIB unik (4/2/1/3); QA-2 menemukan 1 WAJIB (penamaan Maliki pada 1-2). Tidak ada penolakan temuan atau sengketa KB.
- Satu WAJIB masih terbuka: 1-1-b2 (arti fardhu kifayah); seluruh temuan lain diperbaiki dan dikonfirmasi QA ulang. Tidak ada WAJIB fikih terbuka.
- Empat pelajaran pernah “di bawah contoh”; keempatnya terakhir “setara contoh”. Pola kaku paling berulang: definisi abstrak atau beberapa gagasan/syarat bertumpuk dalam satu paragraf. Ada pula bahasa meta penyusun pada 1-2. Pola dicatat di ORKESTRASI.
- Peta klaim dan tiga paragraf paling kaku tiap putaran tersimpan di QA.md. Peta akhir: 46 satuan klaim 1-1, 36 klaim unik 1-2, 42 klaim berbeda 1-3, 53 butir klaim 1-4. Cara menghitung tiap QA disebut di log; angka bukan hitungan klaim tanpa pengulangan yang seragam.

## Gerbang dan hal yang tidak ditemukan di KB

### G-KB/G-Revisi: arti fardhu kifayah (1-1-b2)

Penulis dan QA-2 mencari seluruh docs/kb/; KB01 bagian1.1 dan tabel R01-8 hanya menyebut status hukum belajar, tanpa definisi istilah. QA-1 mewajibkan arti pertama menurut pembuka panduan-gaya dan daftar-periksa Bahasa. Definisi dari pengetahuan luar tidak ditambahkan. Setelah tiga putaran, 1-1 ditahan. Pemilik perlu menyediakan dasar KB atau memutuskan kebutuhan perubahan kit melalui G-Luar; orkestrator tidak melonggarkan aturan.

### G-Luar: pengenal R19-5

Penulis melaporkan `materi:cek` menolak R19-5 di dua lokasi; QA-2 mengonfirmasi token sah dan tepat di KB19 bagian19.1,19.3–19.4 dan tabel Dasar dan Rujukan, jenis FM, Keputusan3/1444H Lajnah al-Ijtihad wa al-Fatwa. Token tetap dipertahankan; tidak diganti rujukan yang salah untuk memaksakan lolos.

Kebutuhan di luar konten/: pengenal rujukan/pemeriksa perlu mengenali tabel KB19. Lokasi implementasi dan penyebab teknis belum diaudit karena di luar tugas konten. Tidak ada perubahan pemeriksa, glosarium, kit, atau KB. Pemilik perlu mengizinkan/menangani perbaikan ini sebelum 1-4 dapat lolos mesin. Kegagalan R19-5 pertama terjadi pada cek berkas setelah penyuntingan (dua galat di baris78 dan122 versi tersebut); satu pemanggilan terdahulu lolos sebelum penyuntingan efektif, sehingga bukan kegagalan R19-5.

### G-Luar tambahan: QA.md dibaca sebagai pelajaran

Cek folder menemukan galat ketiga: konten/materi/modul-01/QA.md:1 “berkas harus diawali kepala \"---\"”. Panduan orkestrator mewajibkan QA.md di dalam folder modul, tetapi pemeriksa memindainya sebagai materi. QA.md tidak dihapus, dipindah, atau diberi kepala pelajaran palsu. Pemilik perlu menangani pengecualian berkas QA pada pemeriksa, atau memperbaiki kontrak lokasi log lewat perubahan panduan di luar konten/.

## Cek akhir seluruh folder

Penulis menjalankan `pnpm materi:cek konten/materi` setelah semua revisi, dengan login:false dan timeout45. Exit1: 5 berkas, 3 galat, 1 peringatan.
- 1-1: durasi10menit vs estimasi5menit,901kata (minimum kit10); 0galat/1peringatan.
- 1-2 dan1-3: lolos, masing-masing0galat/0peringatan.
- 1-4 baris84 dan132: kode R19-5 tidak dikenali,2galat/0peringatan.
- QA.md baris1: berkas harus diawali kepala “---”,1galat/0peringatan.

Satu pemanggilan terdahulu tanpa keluaran dihentikan Ctrl-C (exit130), tidak dihitung sebagai galat konten. Pemanggilan akhir merupakan kegagalan R19-5 kedua, bukan tiga; tidak diulang lagi. G-Gagal belum terpicu. Tidak ada klaim cek folder lulus.

### G-Pilot

Belum terpenuhi: baru dua pelajaran lolos-QA dan cek seluruh folder menghasilkan 3 galat dan 1 peringatan. Jangan lanjut modul2 atau soal. Setelah hambatan ditutup dan cek lulus, pemilik menilai gaya/kedalaman/ketegasan QA, disarankan membaca 1-4 utuh dan QA.md. Catatan pemilik tetap kosong; keputusan hanya ditulis pemilik.

## Fakta wajib benar yang tersentuh

| Pelajaran | Butir | Status menurut QA |
|---|---|---|
| 1-1 | 14,15; 4 sebagai pengecoh harga | status riwayat/nomor tepat; waktu penilaian barang tidak diajarkan sebagai hukum |
| 1-2 | 1,2,5,17 | pengecualian wasiat setelah wafat lengkap; piutang termasuk; pembanding menamai madzhab |
| 1-3 | 8; batas3,16,17 | ashabah tanpa sisa dijelaskan; tidak mengurangi jenis kematian; KHI tidak dibahas; radd diberi kondisi/identitas Syafi'i |
| 1-4 | 16,17 | tanpa KHI; sumber fatwa modern dinyatakan, bukan dinisbatkan sebagai madzhab klasik |

Tidak ada pertentangan KB dengan fakta wajib benar yang dilaporkan kedua QA.

## Istilah usulan (belum ditambahkan ke glosarium)

Inventaris Penulis/QA untuk pemilik; tidak ada perubahan di luar konten/:
- 1-1: faraidh, faridhah, fardhu kifayah, dha'if (Penulis). Definisi fardhu kifayah belum tersedia di KB; G-KB.
- 1-2: tajhiz dan diyat (Penulis; KB1.3–1.4).
- 1-3: baitul mal (Penulis); QA-2 menerima deskripsi fungsi berdasar KB2.3 dan9.4, tanpa hukum tambahan.
- 1-4: hibah, qabdh, lazim, wasiat, taswiyah, tabarru', sakit maut, ujrah mitsl (QA-2); makruh juga diusulkan Penulis. Sumber KB1.6 dan19.

## Batas pelaksanaan

Tidak membuka .env*, tidak menjalankan impor/bank/pulihkan/ekspor, tidak menyentuh produksi, tidak push atau merge ke main. Tidak mengubah berkas di luar konten/ dalam pengerjaan materi; dokumen terbaru di luar konten/ hanya masuk melalui sinkronisasi origin/main yang diminta pemilik.
