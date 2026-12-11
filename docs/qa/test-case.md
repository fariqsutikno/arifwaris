# Katalog Test Case QA v2 Arif Waris

Titik awal untuk agen audit. Agen **boleh dan wajib menambah** TC baru. Setiap TC diisi kolom
**Hasil nyata** dan **Status** (Lulus / Gagal / Sebagian / Tidak bisa diuji + alasan).

- Angka yang diharapkan untuk kasus fikih **selalu diambil dari `docs/kb/16_kasus_uji.md`** (dan `18_matriks_khilaf.md` untuk madzhab lain), bukan dihitung dari ingatan.
- Uji sebagai **tamu**. Login Google tidak dijalankan.
- Setiap TC fitur punya jalur normal (N) dan jalur rusak (R).

---

## A. Klaim artikel v3.2 (`docs/qa/_artikel-v3.2.md`)

| ID | Klaim / skenario | Langkah | Hasil yang diharapkan |
|---|---|---|---|
| TC-A01 | Percobaan 1, kondisi awal | Lab Hitung: laki-laki wafat, istri, ibu, 2 saudara lk kandung | Ashl 12 → tashih 24. Istri 6 (1/4), ibu 4 (1/6), tiap saudara 7. Langkah tashih dijelaskan. |
| TC-A02 | Percobaan 1, "bagaimana kalau ayah masih hidup" **langsung dari Hasil** | Dari Hasil TC-A01, tambah ayah hidup tanpa mengulang wizard | Ashl 12: istri 3, ibu 2, ayah 7 (sisa), kedua saudara terhalang. Alasan terhalang satu kalimat + rujukan. Ada perbandingan sebelum/sesudah (Tabel 7 artikel). |
| TC-A03 | Percobaan 1, kembali ke susunan awal | Setelah TC-A02 | Ada cara kembali ke susunan awal (artikel Tabel 11/14 menjanjikan tautan "kembalikan susunan awal"). |
| TC-A04 | Percobaan 2 (KB16 M2) di Periksa | Ayah wafat: istri, anak lk, anak pr; lalu anak pr wafat (ibu + saudara lk) | Babak 1: 24 (istri 3, anak lk 14, anak pr 7). Babak 2: 3 (ibu 1, saudara 2). Jami'ah 72. Istri 16 = 9 + 7, anak lk 56 = 42 + 14. Harta Rp72 jt → Rp16 jt / Rp56 jt. |
| TC-A05 | Aliran harta terlihat | Di TC-A04 | Pengguna bisa melihat bahwa 16 saham istri berasal dari 9 (sebagai istri) + 7 (sebagai ibu). |
| TC-A06 | Langkah tersulit dibuka satu per satu | Di TC-A04 | "Mengapa 72? Mengapa ×3 dan ×7?" diturunkan di layar beserta alasan tabayun, dan istilah jami'ah diberi arti awam. |
| TC-A07 | Bisa dicoba di Periksa | Ubah TC-A04: anak pr ternyata punya suami | Babak 2 dan jami'ah ikut berubah tanpa mulai dari nol. |
| TC-A08 | Banding madzhab berdampingan | Kasus KB16 #14 (jadd wal ikhwah) dan #13 (musyarrakah) | Hasil Syafi'i, Hanbali, Hanafi, Maliki terlihat bersamaan; baris yang berbeda disorot; sumber disebut (artikel Tabel 6 dan 11). |
| TC-A09 | Latihan: umpan balik per kolom | Kerjakan satu soal tabel faraidh, sengaja salah di satu kolom | Kolom salah ditandai, kolom benar disebut benar, bantuan bertahap (petunjuk dulu, jawaban terakhir). |
| TC-A10 | Satu sumber angka | Bandingkan angka satu kasus di pohon, tabel, langkah, banding madzhab, dan kunci soal | Semua sama. |
| TC-A11 | Berlapis | Hasil kasus apa pun | Lapis 1 siapa dapat berapa; lapis 2 alasan per orang satu kalimat; lapis 3 langkah, tabel, rujukan, dibuka bila diminta. |
| TC-A12 | Arti awam dulu | Seluruh alur Hasil dan Penjelasan | Istilah (hajb nuqshan, ashabah, 'aul, radd, tashih, jami'ah) selalu didahului arti awam; paling banyak satu istilah baru per langkah. |
| TC-A13 | Pola penjelasan papan tulis | Penjelasan langkah | Tiap tahap: pertanyaan → aturan umum → di keluarga ini → hitung + alasan operasi → jembatan ke tahap berikut. |
| TC-A14 | Tugas T1 (peserta uji) | Mulai dari Beranda tanpa petunjuk: istri, ibu, 2 saudara kandung, lalu "kalau ayah masih hidup?" | Selesai tanpa bantuan; peserta bisa menyebut alasan saudara terhalang. |
| TC-A15 | Tugas T2 | Dari Beranda, kasus TC-A04: "Berapa bagian ibu, dan dari siapa saja?" | Ditemukan 16 dan dua sumbernya tanpa bantuan. |
| TC-A16 | Tugas T3 | Dari Beranda, kerjakan satu soal tabel faraidh | Selesai, umpan balik dipahami. |
| TC-A17 | Beranda: "mulai dari ruang mana?" | Buka Beranda sebagai pengguna baru | Jelas ada empat ruang dan dari mana harus mulai (masalah no. 2 di artikel). |
| TC-A18 | Tabel 1 artikel, kolom ARIF | Cek tiap kolom: hasil, dalil, alasan terhalang, langkah hitung, munasakhat, ubah keluarga dan lihat dampak, latihan | Semua ✓ terbukti di aplikasi. |

## B. Ketepatan mesin lewat UI (black-box)

Masukkan tiap kasus lewat UI, lalu cocokkan angka layar dengan KB 16.

| ID | Sumber | Catatan |
|---|---|---|
| TC-B01 – TC-B24 | KB16 #1 – #24 (termasuk #17b) | Termasuk 'umariyyah, 'aul maksimal, minbariyyah, akdariyyah, musyarrakah, jadd wal ikhwah, qarib masy'um, qarib mubarak, tashih 1 dan 2 kelompok, dzawil arham tanzil. |
| TC-B25 – TC-B36 | KB16 M1 – M12 | Munasakhat lewat Periksa/Lab. Catat kalau suatu kasus **tidak bisa dimasukkan** lewat UI. |
| TC-B37 – TC-B43 | KB16 MG1 – MG7 | Gharqa (serentak, terlupakan, lanjut). MG7 harus berujung PERLU_INPUT / TIDAK_DIDUKUNG. |
| TC-B44 | Uji nominal KB16 | Tirkah 150 jt, tajhiz 5 jt, hutang 25 jt, wasiat 50 jt → wasiat dipotong 40 jt, bersih 80 jt; istri 10.000.000, anak lk 46.666.666, anak pr 23.333.333, selisih 1. Uji juga satuan pembulatan 100 dan 1000. |
| TC-B45 | Negatif: beda agama | Dikeluarkan dan tidak menghijab. |
| TC-B46 | Negatif: pembunuh | Dikeluarkan. |
| TC-B47 | Negatif: status hidup tidak jelas | Ditanya (PERLU_INPUT); kalau hilang → mafqud (bab 13b). |
| TC-B48 | Negatif: wasiat kepada ahli waris | Ditandai perlu ijazah. |
| TC-B49 | Negatif: 5 istri | Validasi gagal dengan pesan awam. |
| TC-B50 | Haml | [SYF]: ashabah yang berbagi dengan haml tidak diberi apa pun; ditandai. |
| TC-B51 | Mafqud, khuntsa | Bisa dimasukkan, hasil sesuai bab 13b/13c, atau ditolak dengan jelas. |
| TC-B52 | Tanpa ahli waris (baitul mal) dan semua terhalang | Hasil sah dan dijelaskan, bukan "belum bisa dihitung". |
| TC-B53 | Banding madzhab untuk kasus khilaf di KB 18 | Angka tiap madzhab sama dengan matriks; label madzhab di seluruh halaman ikut berubah. |

## C. Validasi dan input rusak (semua isian)

| ID | Isian | Masukan yang dicoba | Harapan |
|---|---|---|---|
| TC-C01 | Uang | `1.500.000`, `1,5`, `1.5`, `Rp 1.500.000,00`, `-5000`, `0`, `12`, 20 digit, spasi, huruf, tempel dari Excel | Ditolak atau ditafsirkan dengan benar **disertai peringatan**; tidak pernah diam-diam ×100. |
| TC-C02 | Nama orang | kosong, 10.000 karakter, `<script>`, emoji, Arab, RTL override | Aman, tampil sebagai teks, tata letak tidak rusak. |
| TC-C03 | Jumlah orang | 0, negatif, 100, istri ke-5, suami + istri, almarhum perempuan + istri | Dicegah di UI, pesan awam. |
| TC-C04 | Tanggal/urutan wafat | Ahli waris wafat sebelum/sesudah pewaris, urutan bertentangan | Ditanya atau ditolak dengan jelas. |
| TC-C05 | Kontradiksi | "Tidak punya anak" lalu menambah anak; ayah "Belum tahu" | Konsisten, tidak masuk daftar ahli waris diam-diam. |
| TC-C06 | Utang > harta, wasiat > 1/3 | | Peringatan jelas, tidak ada angka negatif. |
| TC-C07 | Impor JSON | file rusak, file kosong, JSON valid tapi skema salah, file 10 MB, file bernama sama dua kali | Pesan awam, tidak macet. |
| TC-C08 | Pencarian (FAQ, Glosarium, Rujukan) | `%`, `_`, regex `.*`, `<b>`, 500 karakter, Arab | Hasil benar, aman. |
| TC-C09 | Isian soal latihan | `1.000`, `1/2`, `0,5`, spasi, negatif | Diterima atau ditolak dengan pesan yang tepat. |
| TC-C10 | URL rekaan | `#/hitung/xyz`, `#/hitung/xyz/langkah/99`, `#/belajar/tidak-ada`, `#/k/aaaa`, `#/rujukan/R99-9`, `#/latihan/soal/zzz`, `#/lab/contoh/x/-1`, `#/%E0` | Halaman jelas ("tidak ditemukan" + jalan keluar), tidak ke beranda diam-diam, tidak crash. |

## D. Navigasi, buka-tutup, dan ketahanan (semua dialog/laci/panel)

Untuk **setiap** dialog, laci, panel, popover, dan overlay (daftar lengkap disusun agen G1 dari kode):

| ID | Aksi | Harapan |
|---|---|---|
| TC-D01 | Tombol X | Tertutup, fokus kembali ke pemicu. |
| TC-D02 | Esc | Hanya lapisan teratas yang tertutup. |
| TC-D03 | Klik tirai | Konsisten antardialog; tidak menghapus isian tanpa peringatan. |
| TC-D04 | Back browser saat terbuka | Menutup lapisan (atau perilaku yang jelas), tidak pindah halaman sambil meninggalkan dialog. |
| TC-D05 | Tab / Shift+Tab | Fokus terkunci di dalam dialog modal. |
| TC-D06 | Gulir di belakang | Halaman belakang terkunci. |
| TC-D07 | Buka dua lapisan (dialog di atas AMIN/Tur/notifikasi) | Urutan z-index benar. |
| TC-D08 | Muat ulang di tengah alur (wizard, kuis, materi, soal) | Posisi pulih atau ada peringatan; isian tidak hilang diam-diam. |
| TC-D09 | Back/forward beruntun di wizard dan Hasil | Selalu ke layar yang diharapkan, tidak membuka kasus lain. |
| TC-D10 | Klik ganda tombol aksi (simpan, bagikan, acak soal, kirim) | Satu aksi saja. |
| TC-D11 | Jaringan mati di tengah aksi | Pesan jelas, data tidak hilang, bisa coba lagi. |

## E. PWA dan aplikasi (build produksi, port 4173)

| ID | Uji | Harapan |
|---|---|---|
| TC-E01 | Manifest | name, short_name, ikon 192/512 + maskable, start_url, scope, display, theme/background color cocok. |
| TC-E02 | Service worker | Terdaftar, aset inti di-cache. |
| TC-E03 | Offline setelah kunjungan pertama | Beranda, Lab Hitung (mesin murni), Belajar yang sudah dibuka, dan Latihan tetap jalan; fitur yang butuh jaringan memberi pesan jelas. |
| TC-E04 | Kriteria install | Terpenuhi; ada ajakan install yang wajar. |
| TC-E05 | Standalone | Tidak ada fitur yang bergantung pada tombol Back browser; safe-area benar. |
| TC-E06 | Pembaruan versi | Pengguna diberi tahu ada versi baru; tidak terjebak versi lama. |
| TC-E07 | Kinerja | Ukuran bundel per chunk, waktu muat pertama, LCP/CLS kasar. |
| TC-E08 | Responsif | 360, 390, 768, 1024, 1440; tanpa scroll horizontal; target sentuh ≥ 24px (idealnya 44px). |
| TC-E09 | Input iOS | Semua isian ≥ 16px (tidak auto-zoom). |

## F. Pengguna kunci (JTBD Tabel 4 artikel)

| ID | Pengguna | Saat… | Ingin… | Lulus bila… |
|---|---|---|---|---|
| TC-F01 | Pelajar | mengerjakan soal dan salah | tahu langkah mana yang salah | Kolom/langkah salah ditunjuk, yang benar diakui. |
| TC-F02 | Pelajar | sudah hafal aturan per bab | melihat aturan bekerja di kasus utuh | Ada jembatan materi ↔ lab (contoh jadi dari materi, dan sebaliknya). |
| TC-F03 | Konsultan | hasil dipertanyakan | menunjukkan pecahan, langkah, rujukan | Bisa ditampilkan, dicetak, atau dibagikan dengan rapi. |
| TC-F04 | Konsultan | menghitung kasus berlapis | memeriksa ulang dengan cepat | Munasakhat bisa dimasukkan cepat dan diperiksa per babak. |
| TC-F05 | Umum | hasil keluar di rapat keluarga | tahu tiap orang dapat berapa rupiah | Nominal jelas, tidak tersembunyi tanpa kontrol. |
| TC-F06 | Umum | ada yang protes "kok saya tidak dapat?" | menunjukkan alasan satu kalimat | Alasan per orang awam, bisa ditunjukkan/dibagikan. |
| TC-F07 | Semua | ragu dengan satu angka | tahu mengapa tanpa kehilangan tempat | Penjelasan angka terbuka di tempat, tidak memindah halaman. |
| TC-F08 | Umum | datang membawa cerita ("Bapak wafat, lalu Kakak menyusul") | mulai dari cerita | Ada jalan masuk yang sesuai (wizard bahasa awam / mode cerita), tanpa harus tahu istilah. |

## G. Inventaris fitur (setiap rute minimal N + R)

| Rute | Fitur | Agen |
|---|---|---|
| `#/` | Beranda (hero, demo, ubin, sapa HP, tentang) | B3 |
| `#/hitung` | Layar awal Lab, PintuLab, template, impor | L1 |
| `#/hitung/<id>/langkah/<n>` | Wizard semua langkah | L1 |
| `#/hitung/<id>` | Hasil, Penjelasan, tabel, pohon, banding madzhab, bagikan, ubah data | L2 |
| `#/hitung/<id>/cerita` | Periksa (kisah per babak) | L3 |
| `#/riwayat` | Kasusmu | L3 |
| `#/k/<slug>` | Kasus yang dibagikan (hanya baca) | L3, S1 |
| `#/lab/contoh/<slug>/<i>` | Contoh jadi dari materi | L3 |
| `#/belajar`, `#/belajar/<slug>` | Daftar dan isi pelajaran | B2 |
| `#/latihan`, `#/latihan/kuis/<paket>`, `#/latihan/soal/<kode>` | Latihan, kuis, soal hitung | B1 |
| `#/faq/<id>`, `#/tanya-jawab/<slug>`, `#/glosarium/<id>` | FAQ, Tanya jawab, Glosarium | B3 |
| `#/rujukan/...` | Rujukan (kategori, kode, kitab) | B3 |
| `#/peringkat` | Peringkat | B3 |
| `#/amin` | AMIN (bila saklar nyala) | G1 |
| `#/privasi`, `#/syarat` | Kebijakan | B3, C1 |
| global | Header, nav bawah, notifikasi, tur, kontrol tampilan, bahasa, FAB, dialog akun/privasi | G1, B3 |

---

## Hasil

Diisi agen per TC: `| ID | Hasil nyata | Status | Bukti |`. Disatukan Opus di Fase 4.
