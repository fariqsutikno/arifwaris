# Peta tombol yang diam-diam ditolak: mockup isian keluarga

Robot (`docs/design/mockup-isian-sumber/peta.test.ts.txt`) mengisi formulir secara acak. Di tiap keadaan ia mencoba
semua tombol yang tampil, lalu memeriksa akibatnya.

| Kapan | Keadaan | Ketukan | Masalah |
|---|---|---|---|
| Sapuan besar, sebagian besar sebelum perbaikan nomor 7 | 5.899 | 66.304 | 0 ditolak; nomor 7 ketahuan dari daftar pemberitahuan |
| Sesudah perbaikan terakhir | 3.232 | 35.259 | 0 |

Ini contoh acak, bukan seluruh kemungkinan. Yang diperiksa adalah mockup, belum aplikasi aslinya.

## Yang ditemukan dan sudah dibetulkan di mockup

| No | Gejala | Sebab |
|---|---|---|
| 1 | "Ya" menikah lagi tidak bereaksi | Suami yang sudah wafat dihitung masih mengisi jatah satu suami |
| 2 | Mengganti "wafat belakangan" menjadi "masih hidup" menghapus keluarganya tanpa bertanya | Penghapusan hanya ditanya di sebagian tombol. Sekarang semua perubahan lewat satu pintu, dan yang ikut hilang disebut dulu |
| 3 | Orang tertinggal di data tapi tidak tampil | Pertanyaannya hilang, orangnya tidak |
| 4 | Batas jumlah (istri 4, orang 30) tidak diberi alasan | Tombol tambah hanya diam. Sekarang alasannya tertulis |
| 5 | Anak dari ibu yang wafat belakangan: ayahnya jadi orang baru, lalu buntu | Ayahnya tidak pernah ditanya. Sekarang dipilih dari suami yang tercatat |
| 6 | Dua orang bersebutan sama ("Kerabat", "Istri Ayah") | Sebutan tidak membawa hubungan dan nomor |
| 7 | Mengisi ayah atau ibu ikut menghapus suami atau istri yang sudah diisi | Pertanyaan pasangan tersembunyi selama "menikah lagi" belum dijawab, sehingga orangnya dianggap tidak punya tempat |

## Untuk penerapan ke aplikasi

- Bawa robot ini sebagai uji, dan jalankan pada kode aplikasi.
- Satu pintu perubahan (`rapikanOrang`) dan alasan batas (`alasanPenuh`) ikut dibawa.
