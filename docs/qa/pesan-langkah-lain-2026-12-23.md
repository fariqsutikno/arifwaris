# Pesan di langkah Almarhum, Harta, dan Periksa

Diperiksa 23 Desember 2026 dengan membaca kode dan teks aplikasi (commit `dda9a55a`; di cabang `qa-v2-perbaikan` kode ketiga langkah ini belum berubah). Belum ada yang diubah.

Patokannya sama dengan langkah Keluarga: jangan mengulang pertanyaan; di dekat isian = cara menjawab, di bar bawah = apa yang kurang.

## Perlu dibetulkan

| No | Langkah | Kapan muncul | Sekarang | Masalah | Usulan |
|---|---|---|---|---|---|
| 1 | Almarhum | Jenis kelamin belum dipilih | Bar: "Pilih dulu jenis kelamin almarhum." | Hanya di bar bawah. Dua kartu pilihannya tidak ditandai merah dan layar tidak digulir ke sana. | Kartu ditandai, di bawahnya "Pilih salah satu: laki-laki atau perempuan." Bar: "Jenis kelamin almarhum belum dipilih." |
| 2 | Almarhum | "Hartanya sudah dibagi?" belum dijawab | "Pilih salah satu jawaban." di bawah pilihan dan di bar | Kalimat sama dua kali; di bar tidak jelas jawaban apa. | Di bawah pilihan: Pilih salah satu. Kalau tidak yakin, pilih "Tidak tahu". Bar: "Belum dijawab: apakah harta {nama} sudah dibagi?" |
| 3 | Almarhum | Tahun wafat baru 1–3 angka | Tidak ada pesan | Angkanya diam-diam tidak tersimpan. | Sesudah pindah dari kotaknya: "Tulis 4 angka, misalnya 1975, atau kosongkan." |
| 4 | Harta | Total masih Rp 0 | "Isi total harta, harus lebih dari Rp 0." di kotak dan di bar | Kalimat sama dua kali; tidak menyebut bahwa langkah ini boleh dilewati. | Di kotak: Isi jumlahnya, atau tekan "Lewati, tampilkan pecahan saja" di bawah. Bar: "Total harta belum diisi." |
| 5 | Harta | Total masih Rp 0, cara "Rinci per jenis" | Pesan merah di jenis harta pertama saja | Seolah jenis pertama wajib diisi, padahal boleh jenis mana pun. | Pindahkan ke baris total: "Isi minimal satu jenis harta, atau lewati langkah ini." |
| 6 | Harta | Mengetik koma, minus, huruf, atau terlalu panjang | "Isi bilangan bulat rupiah saja, tanpa koma, minus, atau huruf, paling banyak 15 angka." | Empat sebab dalam satu kalimat; orang harus menebak yang mana. | Sebut sebabnya saja: "Tulis tanpa koma, sampai rupiah penuh." / "Tulis angkanya saja, tanpa huruf." / "Jumlahnya tidak bisa minus." / "Paling banyak 15 angka." |
| 7 | Harta | Harta kurang untuk biaya jenazah atau utang | "{pos} terbayar {terbayar} · tidak tertutup tirkah {kurang}" | "Tidak tertutup tirkah" sulit dipahami orang awam. | "Harta tidak cukup untuk {pos}. Terbayar {terbayar}, masih kurang {kurang}." |
| 8 | Harta | Wasiat melebihi sisa harta | "Bagian wasiat di atas {sisa} tidak bisa dipenuhi dari tirkah." | Tidak bilang bahwa {sisa} adalah sisa harta. | "Sesudah biaya jenazah dan utang, harta tersisa {sisa}. Wasiat di atas jumlah itu tidak bisa dipenuhi." |
| 9 | Periksa | Tambah kejadian, waktunya belum dipilih | "Pilih salah satu dulu." | Tidak menyebut apa yang dipilih, dan pilihannya tidak ditandai. | "Pilih kapan kejadiannya, sesudah siapa wafat." Pilihannya ditandai merah. |
| 10 | Periksa | Ada orang yang keadaannya belum pasti | "{daftar}: belum dipastikan masih hidup atau tidak." | Kalau orangnya banyak, bar bawah jadi panjang. | Sampai 3 orang disebut namanya; lebih dari itu "{n} orang belum dipastikan masih hidup atau tidak." |

## Sudah cukup jelas

- Tahun di luar rentang: "Isi tahun antara 1900 dan {tahun ini}."
- Mengganti jenis kelamin, mengosongkan harta, dan menghapus kewajiban: semuanya menyebut apa yang ikut terhapus.
- Harta habis untuk biaya jenazah dan utang; wasiat lebih dari sepertiga.
- Periksa: "Pastikan dulu urutan wafat {a} dan {b}.", "Keluarga belum lengkap: {bagian}.", dan pesan gagal menyalin.

## Batas pemeriksaan

Yang dibaca adalah jalur kasus keluarga. Pesan jalur latihan ("Isi ahli waris {nama} dulu.", kondisi khusus) belum ditinjau. Belum dicoba langsung di layar aplikasi.
