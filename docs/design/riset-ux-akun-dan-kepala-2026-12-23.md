# Riset UX: bilah atas, persetujuan data, pengaturan akun (2026-12-23)

Pemicu: pemilik mencoba versi QA saat masuk akun. Kritik: hierarki persetujuan kurang enak dibaca, tombol bilah atas terlalu banyak, Simpan tertutup menu bawah, pengelompokan pengaturan tidak jelas (perangkat, tautan).
Mockup: `mockup-akun-dan-kepala.html`.

## Audit
| Bagian | Temuan |
|---|---|
| Bilah atas | Enam kendali setara (streak, lonceng, akun, suara, bahasa, tur). Bahasa paling lebar padahal paling jarang diganti. |
| Persetujuan | Satu paragraf tujuh kalimat tanpa jeda; tautan terpisah dari izin yang dijelaskannya; judul hanya menyebut privasi padahal juga syarat layanan. |
| Pengaturan | Sebagian pilihan langsung berlaku (simpan riwayat), sebagian menunggu Simpan. Judul kapital kecil semua setara. Perangkat berupa daftar berpoin dengan aksi menempel di teks. Tautan disebut dengan kode, bukan nama kasus. |
| Bug (sudah diperbaiki) | Dialog di dalam `.kepala` tertutup nav bawah; judul Tautan tampil tanpa isi. |

## JTBD
1. Saat baru masuk, saya ingin tahu cepat apa yang terjadi dengan data saya, supaya bisa memutuskan tanpa curiga.
2. Saat belajar, saya ingin bilah atas tidak mengganggu, supaya fokus ke isi.
3. Saat ada yang perlu diatur, saya ingin langsung menemukan kelompoknya dan yakin sudah tersimpan.

## HMW dan ide (Paham · Dampak · Usaha, 1–5; usaha tinggi = berat)
| HMW | Ide | P | D | U |
|---|---|---|---|---|
| Bilah atas lebih tenang? | **A. Streak, lonceng, akun; bahasa dan suara di menu akun** | 5 | 5 | 2 |
| | B. Lonceng dan akun saja | 4 | 3 | 2 |
| | C. Semua tetap, hanya diperkecil | 3 | 1 | 1 |
| Persetujuan cepat dipahami? | **A. Tiga poin berikon, tautan di kalimat izin** | 5 | 5 | 1 |
| | B. Satu kalimat dan dua izin | 4 | 3 | 1 |
| | C. Dua langkah bergantian | 3 | 3 | 3 |
| Pengaturan mudah ditemukan dan pasti tersimpan? | **A. Halaman tersendiri, langsung tersimpan** | 5 | 5 | 3 |
| | B. Jendela kecil, dikelompokkan ulang, langsung tersimpan | 4 | 4 | 2 |
| | C. Jendela dengan tab | 3 | 3 | 3 |

## Catatan sebelum dibangun
- Tamu (belum masuk) juga perlu bahasa dan suara: menu yang sama, isinya "Masuk dengan Google", Bahasa, Suara.
- Tautan yang dibagikan tidak tampil bila tidak ada. Nama kasus diambil dari perangkat; bila kasusnya tidak ada di perangkat, tampilkan tanggal dibagikan.
- Poin persetujuan harus tetap menyebut AMIN begitu AMIN dinyalakan lagi (T326).
- Gerak (animasi) ikut masuk ke menu akun bersama Suara; mockup hanya menggambar Suara.

Keputusan pemilik (2026-12-23): opsi A untuk ketiganya. Bilah atas gaya Logivo menjadi bawaan semua halaman, bukan dipasang per halaman.
