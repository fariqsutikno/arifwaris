# Kriteria audit konsistensi & kerapian (putaran K)

Satu temuan = satu pelanggaran kriteria di bawah, dengan contoh minimal dua tempat yang berbeda (inkonsistensi selalu butuh pembanding). Sebut kode kriteria di kolom Heuristik.

## A. Bahasa & istilah
- **A1 Satu konsep satu kata**: istilah yang sama untuk hal yang sama di semua layar (mis. ahli waris/penerima, harta/tirkah, bagian/jatah, utang/hutang, Hasil/Pembahasan, Kasusmu/Riwayat).
- **A2 Ejaan istilah fikih** sesuai `docs/kb/15_glosarium.md` (ashabah, 'aul, radd, mahjub, dzawil arham, munasakhat, tashih) — huruf, apostrof, kapital, miring.
- **A3 Sudut pandang & sapaan**: "kamu/Anda/-mu", label relasi dari sudut pandang siapa (almarhum vs pengguna) konsisten.
- **A4 Register & nada**: santai vs formal, kalimat perintah vs ajakan, tanda seru, emoji.
- **A5 Kapitalisasi & tanda baca**: judul (Title Case vs kalimat), tombol, label, titik di akhir, elipsis, tanda petik.
- **A6 Format angka**: Rp (spasi, titik ribuan, "jt"/"juta"), pecahan (1/6 vs ⅙ vs "seperenam"), persen, tanggal, angka Arab vs Arab-Indic.
- **A7 Pesan galat/kosong/sukses**: struktur sama (apa yang salah + cara memperbaiki), nada sama.

## B. Visual & komponen
- **B1 Token**: warna, radius, bayangan, border, jarak (skala spasi) tidak hardcode / tidak menyimpang.
- **B2 Tipografi**: keluarga font, skala ukuran h1–h4/badan/keterangan, tebal, tinggi baris.
- **B3 Komponen sejenis tampil sama**: tombol utama/sekunder/tautan, kartu, chip, dialog, laci, toast, tooltip, tab, input, stepper, ikon (lucide, ukuran, stroke).
- **B4 Perataan & grid**: tepi kiri sejajar, jarak antarkartu, padding dalam kartu, angka rata kanan di tabel.
- **B5 Keadaan**: hover, fokus, aktif, nonaktif, memuat, kosong, galat — ada dan seragam di semua komponen sejenis.
- **B6 Ikon & ilustrasi**: makna ikon sama di mana-mana (ikon yang sama tidak dipakai untuk dua arti), tanpa emoji.

## C. Perilaku & interaksi
- **C1 Pola buka-tutup**: semua dialog/laci tutup dengan X, Esc, klik scrim (atau sengaja tidak) secara seragam; fokus masuk & kembali.
- **C2 Konfirmasi & urungkan**: aksi destruktif setara diperlakukan setara.
- **C3 Navigasi**: Kembali/Back, breadcrumb, judul halaman, posisi gulir setelah kembali.
- **C4 Umpan balik**: aksi setara memberi umpan balik setara (toast/inline/suara).
- **C5 Pintasan & keyboard**: Enter/Spasi/panah/Esc bermakna sama di semua komponen sejenis.
- **C6 Urutan alur**: langkah setara di jalur berbeda (pintu cepat vs wizard vs kanvas) menanyakan hal sama dengan urutan dan kata sama.

## D. Isi & data (satu sumber kebenaran)
- **D1 Angka sama di semua tempat**: Hasil, tabel, Sinema, pohon, bagikan, cetak, ekspor, materi.
- **D2 Label orang sama**: nama/relasi/status di pohon, kartu, tabel, narasi.
- **D3 Penjelasan tidak bertentangan**: materi vs Hasil vs Sinema vs FAQ vs Rujukan vs kebijakan.
- **D4 Tidak ada kode internal / sisa draf / placeholder / TODO / lorem** di UI.
- **D5 Konsistensi antar-madzhab & antar-bahasa** (ID/العربية).

## E. Responsif & kerapian
- **E1** Tidak ada teks terpotong, tumpang tindih, yatim (satu kata di baris terakhir judul), luapan horizontal, gulir ganda.
- **E2** Breakpoint 360/390/768/1024/1440 menjaga hierarki yang sama.
- **E3** Target sentuh ≥ 24 px, jarak antartarget.
- **E4** Kontras teks & ikon ≥ AA di semua keadaan.
