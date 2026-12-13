# Temuan KC: Konsistensi perilaku & interaksi (kriteria C) dan angka/label (D1, D2)
Origin/tab: http://localhost:5177 (web-d), tab sendiri, 1280×800 utama, 390×844 untuk laci · Waktu: 12 Desember 2026, ±16.40-17.05 (jam aplikasi) · Jumlah: 🔴 0 · 🟠 9 · 🟡 14 · 💡 2

Cara kerja: tiap dialog diuji dengan skrip yang membuka lewat pemicu yang difokuskan, mencatat peran/judul/fokus awal/tombol, lalu menekan Esc **di elemen yang sedang fokus** (sama dengan papan ketik sungguhan), klik scrim (mousedown+mouseup+click pada pembungkus), Back, dan membandingkan fokus akhir dengan pemicu. Kode dibaca untuk akar masalah (🧾). Kasus uji: pewaris laki-laki; istri, ibu, ayah, 2 anak laki-laki, 1 anak perempuan; harta Rp 750 jt, hutang Rp 50 jt, dibuat lewat dua jalur (pintu cepat "Belajar atau latihan soal", wizard "Kasus keluarga sungguhan"). Dua kasus uji bernama "KC uji D1 baru" dan "Istri, 2 Anak laki-laki, Anak perempuan, Ayah, Ibu" tersisa di Kasusmu (tidak dihapus karena penyimpanan lokal dipakai bersama agen lain).

Catatan penting: `laporan-qa-v2.md` sudah punya Matriks Buka-Tutup (bagian 7). Berkas ini **tidak menggandakannya**; ia menambah kolom yang belum ada (scrim di dialog, gulir latar, Back, tombol utama/sekunder, penutup), tempat baru, dan akar masalah di kode. Tempat baru untuk butir lama ada di bagian 3b.

## 1. Status butir v2 yang disentuh (v1 tidak dipakai untuk cakupan ini)
| ID | Status | Catatan singkat + bukti |
|---|---|---|
| HSL-017 (fokus kembali ke BODY) | Masih ada, tempat bertambah | ✅ 1280: Ubah nama kasus, Ubah harta, "Reset skenario?", "Hapus kasus ini?" (Kasusmu), Langkah demi langkah, Modal orang, Lembar dalil (390) semua kembali ke BODY. Yang benar: Lembar Bagikan, Pilih pembulatan, Panel KHI, Pohon layar penuh. |
| VIS-005 / HSL-026 (Pilih madzhab: Esc mati, fokus BODY) | Masih ada, juga di 1280 | ✅ `$esc` pada elemen fokus (tombol "ganti madzhab" di belakang) tidak menutup; akar kode di KC-005. |
| GAY-030 (Batal primer, Simpan sekunder) | Masih ada, lebih luas | ✅ bukan hanya dialog simpul pohon; lihat KC-009. |
| HSL-018 (tombol merah "Hapus kasus ini" dalam lembar Bagikan) | Masih ada | ✅ ada; sekarang menyisakan akibat tambahan di KC-008. |
| LAB-016, LAB-060 (Back wizard keluar dari Lab) | Masih ada | ✅ Langkah 4 → Back → `#/riwayat`. |
| LAB-098 (penghitung tanpa konfirmasi) | Masih ada | ✅ penghitung "−" di pintu cepat tanpa konfirmasi; padahal tombol "Hapus" per orang di wizard sungguhan memakai konfirmasi (lihat KC-012). |
| CPY-004 (hutang/utang) | Masih ada, satu layar | ✅ Hasil: "sudah bersih dari **utang** dan wasiat" tepat di atas "−**hutang** Rp 50.000.000"; Langkah demi langkah "Hutang". |
| HSL-066 (Rp tanpa spasi) | Masih ada, tempat bertambah | ✅ narasi Langkah demi langkah (teks) "Rp750.000.000", "Rp116.666.666"; tabel dan Hasil "Rp 116.666.666". |
| HSL-004 (kartu "Bandingkan madzhab") | Masih ada | ✅ 1280: kartu "Bandingkan madzhab" membuka dialog **Pilih madzhab** (mengganti hasil), bukan tampilan banding. |
| HSL-025 ("Sisa pembulatan Rp 1 … Rp 3") | Masih ada | ✅ teks `Sisa pembulatanRp 1` lalu `Rp 3`. |
| HSL-091 (Unduh tanpa toast) | Tidak diuji ulang | 🧾 tak ada penanda di `LembarBagikan.tsx`. |

## 2. Hasil test case
| TC | Hasil nyata | Status | Bukti |
|---|---|---|---|
| TC-KC-01 Esc menutup 14 dialog/laci/panel | 11 menutup; Pilih madzhab, (kode) Tambah Anak, Bagikan tautan tidak menutup bila fokus di luar; Laci menutup tetapi fokus tersangkut | Sebagian | ✅ 1280/390, 🧾 |
| TC-KC-02 Klik scrim | `.modal-latar` (8 komponen) menutup; `.konfirmasi` (≥10) tidak; DialogBagikan menutup lewat mousedown | Gagal (tidak seragam) | ✅ 5 dialog, 🧾 sisanya |
| TC-KC-03 Fokus kembali ke pemicu | 4 dari 13 benar | Gagal | ✅ |
| TC-KC-04 Gulir latar terkunci | `body.style.overflow` = `visible` di 9 dialog diukur; `hidden` hanya Langkah demi langkah dan Pohon layar penuh | Gagal | ✅ `getComputedStyle(document.body).overflow` |
| TC-KC-05 Back saat dialog terbuka | Meninggalkan halaman (Hasil → Kasusmu), dialog dan isiannya hilang; laci 390 sama | Gagal | ✅ |
| TC-KC-06 Esc bertingkat (Pohon penuh → Bagikan hasil ini → Langkah) | Esc pertama menutup lembar teratas, kedua menutup pohon, fokus kembali ke "Layar penuh" | Lulus | ✅ |
| TC-KC-07 Konfirmasi hapus kasus dari Hasil | Dialog `alertdialog`, fokus awal Batal, Hapus merah, toast Urungkan (kode) | Lulus | ✅ dialog, 🧾 `Aplikasi.tsx:121-135` |
| TC-KC-08 Konfirmasi hapus kasus dari Kasusmu | Dialog beda gaya dan beda janji ("tidak bisa dikembalikan") | Gagal (setara) | ✅ |
| TC-KC-09 Ubah harta: Enter menyimpan | Dialog tetap terbuka, nilai tak tersimpan | Gagal | ✅ tombol Return sungguhan |
| TC-KC-10 Ubah harta: nilai diubah lalu klik scrim | Tertutup, nilai Rp 760 jt hilang, Hasil tetap Rp 700.000.000, tanpa tanya | Gagal | ✅ |
| TC-KC-11 Salin teks Bagikan | Toast "Teks disalin" (z 75 di atas lembar z 60); lembar tetap terbuka | Lulus | ✅ |
| TC-KC-12 Ganti madzhab ke Hanbali lalu Syafi'i | Tanpa konfirmasi, tanpa toast, ringkasan hero berubah; dikembalikan ke Syafi'i | Sebagian | ✅ |
| TC-KC-13 Reset skenario | Dialog "Reset skenario?" lalu "Reset"; setelah itu Lab Hitung tanpa toast | Sebagian | ✅ |
| TC-KC-14 Hapus orang di wizard sungguhan | `alertdialog` "Hapus Anak perempuan 1?", Batal tautan, Hapus merah | Lulus | ✅ |
| TC-KC-15 Angka tiap orang di 9 tempat (D1) | Semua sama; lihat bagian 4.5 | Lulus | ✅ |
| TC-KC-16 Label orang di 9 tempat (D2) | 4 bentuk berbeda untuk orang yang sama | Gagal | ✅ |
| TC-KC-17 Tiga jalur input, keluarga sama | Hasil identik; pertanyaan, urutan, kata, tombol akhir berbeda | Sebagian | ✅ |
| TC-KC-18 Popover Lonceng dan "Gerak dan suara" | Esc menutup, fokus tetap/kembali ke pemicu | Lulus | ✅ |
| TC-KC-19 Tur singkat | Fokus masuk ke "Lanjut", Esc menutup, fokus ke BODY | Sebagian (BRD-012) | ✅ |
| TC-KC-20 Menu simpul pohon dan menu akun | Tidak diuji di browser | Tidak bisa diuji | simpul pohon tak bisa diketuk (LAB-079), menu akun butuh login |

## 3. Temuan baru
Rute dasar: Hasil kasus = `#/hitung/<id>`; wizard = `#/hitung/<id>/langkah/<n>`; Kasusmu = `#/riwayat`; materi = `#/belajar/<slug>`.

| ID | Sev | Di bagian mana | Masalahnya | Cara memunculkan | Dampak | Saran | Heuristik | Bukti |
|---|---|---|---|---|---|---|---|---|
| KC-001 | 🟠 | Semua dialog kecuali dua, Hasil dan Belajar | **Gulir latar tidak dikunci.** Hanya Langkah demi langkah dan Pohon layar penuh mengunci gulir; 9 dialog lain (Bagikan, Ubah harta, Ubah nama, Pilih madzhab, Pilih pembulatan, KHI, Modal orang, Reset, Lembar dalil) membiarkan halaman di belakang bergulir. | Hasil → buka "Ubah harta" → gulir roda/sentuh di atas scrim. | Di HP latar ikut bergulir di bawah dialog; fokus visual dan posisi bacaan hilang. Pola tidak seragam di komponen sejenis. | Satu hook kunci gulir dipakai semua dialog (mulai dari `ui/Dialog.tsx`, `modal-latar`). | C1, H4 | ✅ `body.overflow` `visible` (9 dialog) vs `hidden` (2); 🧾 `PohonLayarPenuh.tsx:60-64`, `LangkahDemiLangkah.tsx:63-66`, tidak ada tempat lain yang menyentuh `body.style.overflow` |
| KC-002 | 🟠 | Dialog Hasil, Lab, Belajar (dua keluarga komponen) | **Klik scrim menutup di satu keluarga dan tidak di keluarga lain.** `.modal-latar` (Modal orang, Ubah harta, Ubah jumlah, Lembar Bagikan, Panel KHI, Pilih pembulatan, Profil, Lembar dalil) menutup; `.konfirmasi` (DialogKonfirmasi, Pilih madzhab, Beri nama, Tambah anak, dialog keadaan/janin) tidak; DialogBagikan menutup lewat `mousedown` (bukan `click`). | Buka "Ubah harta" lalu klik area gelap = tutup. Buka "Beri nama kasus" lalu klik area gelap = tetap. | Pengguna tak bisa menebak; sama-sama tampak seperti modal berlatar gelap. | Pilih satu aturan (disarankan: scrim tidak menutup dialog yang punya isian, menutup yang bersifat baca). | C1, H4 | ✅ 5 dialog (hasil per dialog di bagian 4.1); 🧾 `ui/Dialog.tsx:32-34` (tanpa penangan scrim), `ModalOrang.tsx:75`, `ModalUbahHarta.tsx:20`, `LembarBagikan.tsx:36`, `DialogBagikan.tsx:107` |
| KC-003 | 🟠 | Hasil, "Ubah harta" (`modal-latar`); juga Ubah jumlah dan Profil | **Klik scrim membuang isian tanpa bertanya.** Nilai yang sudah diketik hilang; tidak ada konfirmasi atau peringatan "perubahan belum disimpan". Dialog formulir keluarga `.konfirmasi` (Beri nama) justru tidak tertutup oleh scrim, jadi dua formulir setara diperlakukan beda. | Ubah harta → ketik 760000000 → klik area gelap. Dialog tertutup, hero tetap "Rp 700.000.000", tanpa toast. | Ketuk tak sengaja di HP = kehilangan isian (H5). | Scrim tidak menutup dialog berisian (atau tanya dulu bila nilai berubah). | C1, H5, H3 | ✅ 1280, TC-KC-10; 🧾 `ModalUbahHarta.tsx:20` |
| KC-004 | 🟠 | Hasil, "Ubah harta" (dan `modal-latar` berisian lain) | **Enter tidak menyimpan.** Ubah harta bukan `<form>`: Enter di isian tidak melakukan apa pun (dialog tetap terbuka). Beri nama kasus, Pilih madzhab, Tambah anak adalah `<form>` dan Enter menyimpan. | Ubah harta → ketik nilai → tekan Enter. | Papan ketik dan HP (tombol "Selesai/Go") tampak macet; ketidakkonsistenan antar-formulir. | Bungkus dengan `<form onSubmit>`. | C5, H4, H7 | ✅ tombol Return sungguhan, TC-KC-09; 🧾 `ModalUbahHarta.tsx:21-45` tanpa `<form>`, bandingkan `DialogNama.tsx:19` |
| KC-005 | 🟠 | Pilih madzhab (Hasil); Tambah anak (pohon layar penuh); Bagikan tautan | **Esc dan fokus awal rusak karena akar yang sama.** Tiga dialog memasang `onKeyDown` Esc pada pembungkus tetapi tidak memindahkan fokus ke dalam, sehingga Esc hanya bekerja bila pengguna lebih dulu menekan Tab/klik ke dalam. Pilih madzhab terbukti; Tambah anak dan Bagikan tautan identik di kode. | Hasil → ganti madzhab → tekan Esc tanpa menyentuh apa pun. | Tombol di belakang tetap terfokus; Tab menembus ke halaman (HSL-042). Mengulang VIS-005/HSL-026 dengan akar dan dua dialog baru. | Fokus awal ke judul/tombol Batal, seperti `DialogKonfirmasi` (`ui/Dialog.tsx:30`). | C1, WCAG 2.4.3 | ✅ Pilih madzhab (fokus `button[ganti madzhab]`, `fokusDalam:false`, Esc "tetap terbuka"); 🧾 `DialogMadzhab.tsx:21-22`, `DialogTambahAnak.tsx:17-18` (tanpa `autoFocus`), `DialogBagikan.tsx:106-107` (hanya masuk fokus lewat tombol); 👀 dua yang terakhir belum dijalankan di browser |
| KC-006 | 🟠 | Belajar, "Daftar materi" (laci, ≤860 px) | **Laci bukan dialog dan fokusnya tersangkut.** `<aside>` tanpa `role`/`aria-modal`; setelah Esc atau klik tirai laci tertutup tetapi fokus tinggal di tombol "Tutup daftar materi" yang kini di luar layar, bukan kembali ke tombol "Daftar materi"; gulir latar tidak terkunci; Back dari laci terbuka meninggalkan halaman. | 390×844, `#/belajar/1-1-apa-itu-faraidh` → "Daftar materi" → Esc. | Pengguna papan ketik/pembaca layar kehilangan tempat; `Tab` berikutnya mulai dari elemen tak terlihat. | Kembalikan fokus ke tombol pemicu saat tutup; beri `role="dialog"` bila modal. | C1, WCAG 2.4.3 | ✅ 390, fokus akhir `button[Tutup daftar materi]`, `overflow: visible`; 🧾 `ui/Laci.tsx:14-20` (tak ada kode kembali fokus) |
| KC-007 | 🟠 | Semua dialog (tak ada yang masuk riwayat peramban) | **Back (peramban atau tombol sistem HP) meninggalkan halaman dan membuang dialog beserta isiannya.** Tidak ada `pushState` di seluruh `src`; dialog tidak punya entri riwayat. | Hasil → "Ubah nama kasus" (ketik) → Back. Kembali ke Kasusmu; ketikan hilang. Laci Belajar 390 sama. | Kebiasaan Android: Back menutup dialog; di sini mengeluarkan dari kasus. | Dorong satu entri saat dialog terbuka dan tutup lewat popstate (atau minimal penjaga). | C3, H3 | ✅ 1280 (Hasil → `#/riwayat`) dan 390; 🧾 grep `pushState` kosong, hanya `replaceState` |
| KC-008 | 🟡 | Hasil, lembar Bagikan → "Hapus kasus ini" → Batal | **Batal di konfirmasi hapus ikut menghilangkan lembar Bagikan dan fokus jatuh ke BODY.** Membatalkan tidak mengembalikan ke tempat asal; pengguna mulai lagi dari tombol Bagikan. | Bagikan → "Hapus kasus ini" → Batal. | Aksi berbahaya yang dibatalkan harusnya tidak menghabiskan konteks. | Tetap tampilkan lembar di bawah konfirmasi, atau kembalikan fokus ke "Bagikan". | C2, H3 | ✅ 1280, `dlg:false`, fokus `body` |
| KC-009 | 🟡 | Dialog formulir vs dialog konfirmasi | **Tombol utama/sekunder berubah arti menurut jenis dialog.** Dialog formulir (Pilih madzhab, Beri nama, Tambah anak): Batal sekunder (kiri) + submit primer (kanan). Konfirmasi non-bahaya (Reset, Buka kasus, Hapus di Kasusmu, Kosongkan, Reset progres): **Batal primer (hitam)**, aksi lanjut sekunder. Konfirmasi bahaya: Batal tautan di kiri, aksi merah di kanan. Modal Ubah harta: Batal ghost kiri + Simpan primer. | Bandingkan "Reset skenario?" (Batal hitam, Reset berbingkai) dengan "Pilih madzhab" (Batal berbingkai, Pakai hitam). | Hitam = "jalan aman" di satu dialog, "jalan lanjut" di dialog lain; mengulang GAY-030 pada seluruh keluarga. | Tetapkan: primer = aksi yang diinginkan pengguna di dialog formulir; di konfirmasi, tebalkan Batal hanya bila aksi berbahaya. | B3, H4 | ✅ kelas `aw-btn-primary/secondary` dibaca di 5 dialog; 🧾 `ui/Dialog.tsx:40-47` |
| KC-010 | 🟡 | Penutup dialog | **Tiga cara menutup yang berbeda, dan sebagian tanpa jalan keluar terlihat.** X ikon di pojok (Modal orang, Lembar dalil, Langkah, Pohon penuh, Laci, Bagikan tautan); tautan teks "Tutup" (Lembar Bagikan atas, Panel KHI atas, Pilih pembulatan bawah); hanya "Batal/Selesai/Oke, paham" (Ubah harta, Ubah jumlah, semua konfirmasi) tanpa X. | Bandingkan Lembar Bagikan (tautan atas), KHI (tautan atas), Pilih pembulatan (tautan bawah), Modal orang (X atas + "Oke, paham" bawah). | Posisi dan bentuk penutup berubah-ubah; Modal orang punya dua penutup berbeda. | Satu pola: X di kanan atas di semua dialog bergulir, Batal di footer untuk formulir. | B3, C1 | ✅ `tombol` dari 8 dialog di bagian 4.1; 🧾 `ModalOrang.tsx:83,177`, `LembarBagikan.tsx:41`, `KartuPembagian.tsx:217` |
| KC-011 | 🟠 | Hapus kasus: Hasil (lewat Bagikan) vs Kasusmu/Lab | **Aksi yang sama punya dua dialog dengan judul sama tetapi janji berbeda.** Hasil: `alertdialog`, Batal tautan + Hapus merah, "dari perangkat ini dan dari akunmu (bila kamu masuk)", dan toast **Urungkan** sesudahnya. Kasusmu: `dialog` biasa, Batal primer + Hapus sekunder, `"<nama>" akan dihapus dari perangkat ini dan akunmu, dan tidak bisa dikembalikan`, tanpa Urungkan (padahal `pulihkanKasus` ada). Tamu dijanjikan "akunmu". | Buka satu kasus → Bagikan → Hapus kasus ini; lalu di `#/riwayat` → Hapus pada kartu yang sama. | Dua jawaban untuk "bisa dikembalikan?"; salah satunya salah. | Satu komponen dan satu janji; pakai toast Urungkan di keduanya. | C2, H4, A7 | ✅ teks dan kelas tombol keduanya; 🧾 `Hasil.tsx:584`, `lab/BerkasKasus.tsx:47`, `Aplikasi.tsx:121-135` |
| KC-012 | 🟡 | Seluruh aksi destruktif | **Tingkat bahaya dan kata tombol tidak setara.** Reset progres Belajar (ketik "reset progres", tak terbalik) bergaya non-bahaya; Hapus orang (mudah ditambah lagi) bergaya merah; "Buka kasus ini?" (tak merusak) dikonfirmasi; penghitung "−" di pintu cepat menghapus orang bernama tanpa konfirmasi (LAB-098); ganti madzhab tanpa konfirmasi/urungkan. Kata tombol lanjut: Hapus, Hapus semua, Kosongkan, Reset, Reset progres, Ya hapus, Lanjut, Pindah, Tetap keluar, Buka. | Lihat tabel 4.2. | Konfirmasi terasa acak sehingga dilewati tanpa dibaca (kelelahan dialog). | Tiga tingkat tetap: ringan (tanpa konfirmasi, Urungkan), sedang (konfirmasi), berat (ketik kata kunci, merah). Satu kata untuk satu jenis tindakan. | C2, H5, A5 | ✅ dialog yang dibuka dan tombol dibaca; 🧾 `Belajar.tsx:162-167` (kata kunci tanpa `bahaya`), `TabelLatihan.tsx:345` (bahaya + kata kunci), `KartuMayit.tsx:46` ("Lanjut") |
| KC-013 | 🟡 | Umpan balik simpan/salin/bagikan/unduh/tambah/reset | **Umpan balik aksi setara tidak setara.** Salin teks di lembar Hasil: toast "Teks disalin" (lembar tetap terbuka); salin tautan di DialogBagikan: ikon+kata "Tersalin" inline; gagal salin: toast di Hasil, **diam** di DialogBagikan; simpan nama: tidak ada toast, hanya nama dan jam "Tersimpan" berubah; Ubah harta/Ubah jumlah/Tambah orang/Reset skenario/ganti madzhab: tanpa umpan; Unduh file kasus: tanpa umpan (HSL-091); hapus kasus: toast + Urungkan. | Lihat tabel 4.3. | Pengguna tak yakin aksi berhasil, apalagi di dialog yang tertutup sendiri. | Satu aturan: aksi yang menutup dialog memberi toast singkat; aksi yang tetap di dialog memberi umpan inline. | C4, H1 | ✅ `.toast`, `.status-simpan`, `role=status` dibaca; 🧾 `Hasil.tsx:374-375`, `DialogBagikan.tsx:70-71`, hanya `Aplikasi.tsx` dan `Hasil.tsx` yang merender `<Toast>` |
| KC-014 | 🟡 | Pohon layar penuh, menu "Bagikan" | **Menu ber-`role="menu"` tetapi tidak berperilaku seperti menu, dan namanya berbeda dari isinya.** Fokus tidak pindah ke butir saat dibuka (tetap di "Tutup layar penuh"); panah tidak berfungsi (bandingkan menu orang di wizard yang fokus ke butir pertama dan menanggapi panah). Butir "Ekspor" membuka dialog berjudul "Bagikan hasil ini" yang sama dengan tombol "Bagikan" di Hasil (di sana tanpa menu perantara). | Hasil → Layar penuh → Bagikan → Ekspor. | Dua tingkat untuk hal yang di tempat lain satu tingkat; pembaca layar mengumumkan menu yang tak dapat dinavigasi. | Pakai pola `MenuOrang` atau buang `role=menu`; satukan label. | C5, B3, H4 | ✅ fokus `button[Tutup layar penuh]` sesudah menu terbuka; 🧾 `PohonLayarPenuh.tsx:121-126`, `wizard/MenuOrang.tsx:32-39` |
| KC-015 | 🟡 | Wizard "Keluarga": pintu cepat vs wizard sungguhan | **Label anak berbeda dan penomoran berubah.** Pintu cepat: "Anak laki-laki / Anak perempuan" (angka ×2). Wizard sungguhan: "Laki-laki / Perempuan" di penghitung dan daftar "Anak perempuan **1**" untuk satu-satunya anak perempuan, sementara panel pohon di sebelahnya, ringkasan, dan Hasil menulis "Anak perempuan" tanpa angka. Dialog hapus menulis "Hapus Anak perempuan 1?". | Wizard sungguhan → Anak → Ya → tambah 1 perempuan; bandingkan daftar, ringkasan, dan pohon di layar yang sama. | Orang yang sama punya dua nama di satu layar. | Penomoran hanya bila ada ≥2; satu kamus label. | C6, D2, A1 | ✅ teks langkah 3 kedua jalur |
| KC-016 | 🟡 | Pertanyaan "beda agama / ikut menyebabkan kematian" | **Letak dan kata berbeda antar-jalur.** Pintu cepat menanyakannya di langkah 4 (Periksa): "Ada ahli waris yang beda agama dengan almarhum, atau ikut menyebabkan kematian almarhum?"; wizard sungguhan di langkah 3 kartu Hal lain: "Ada yang beda agama dengan almarhum, atau terlibat dalam kematiannya?". Urutan dan kata beda untuk pertanyaan yang sama (kata "terlibat" sudah dikeluhkan di LAB-033). | Tempuh kedua jalur sampai selesai. | Orang awam tak bisa membandingkan jawaban; dokumentasi dan tur berbeda per jalur. | Satu kalimat, satu tempat (Hal lain) untuk kedua jalur. | C6, A1 | ✅ teks kedua langkah |
| KC-017 | 🟠 | Pintu cepat, langkah 4 Periksa | **Periksa menyebut harta yang dibagi Rp 750.000.000 padahal yang dibagi Rp 700.000.000.** Kalimat "Harta yang dibagi: harta almarhum, Rp 750.000.000." berdampingan dengan ringkasan samping "YANG AKAN DIBAGI Rp 700.000.000" di layar yang sama; hutang Rp 50 jt tidak disebut di ringkasan tengah. Hasil kemudian berkata 700 jt. | Pintu cepat → harta 750 jt, hutang 50 jt → keluarga → Periksa. | Orang mengecek ceritanya berdasarkan angka yang salah sebelum menekan "Lihat hasil". | Tulis "Harta Rp 750 jt − hutang Rp 50 jt = Rp 700 jt" di Periksa. | D1, H1, H5 | ✅ teks langkah 4 vs ringkasan samping |
| KC-018 | 🟡 | Periksa: pintu cepat vs wizard sungguhan | **Periksa tampil dua rupa dan tombol akhirnya berbeda.** Pintu cepat: "Keluarga almarhum … ubah", "Harta yang dibagi", pertanyaan Ada/Tidak ada, tombol **"Lihat hasil"**. Sungguhan: "Kisah harta almarhum" (naratif, linimasa), "Ada kejadian lain? Tambahkan", tombol **"Ya, benar. Hitung"**; tidak menyebut jumlah uang sama sekali. | Kedua jalur sampai langkah 4. | Pengguna yang berganti jalur mengira ada langkah tersembunyi. | Samakan kerangka (ringkasan keluarga + harta), kisah sebagai tambahan. | C6, A5 | ✅ teks langkah 4 kedua jalur |
| KC-019 | 🟡 | Kasusmu, kartu kasus | **Angka di kartu Kasusmu adalah harta kotor, tanpa label, dan berbeda dari Hasil.** Kartu "KC uji D1" menulis "Rp 750.000.000 · dibuka…"; Hasil dan lembar Bagikan menulis "Rp 700.000.000". | Selesaikan kasus uji (hutang 50 jt) → `#/riwayat`. | Dua angka untuk "harta" tanpa tahu mana yang dibagi. | Label "Harta kotor" atau tampilkan harta yang dibagi. | D1, A6 | ✅ kartu kasus `#/riwayat` |
| KC-020 | 🟡 | Hasil, daftar, tabel, pohon, Sinema, narasi, wizard | **Urutan orang berbeda di enam tempat.** Daftar/tabel Hasil: Istri, Ibu, Ayah, Anak lk 1, Anak lk 2, Anak pr. Pohon: Ayah, Ibu / Istri / anak. Sinema (reveal rupiah): Istri, Ibu, Anak lk 1, 2, Anak pr, **Ayah**. Narasi Langkah: "istri, kedua anak laki-laki, anak perempuan, ayah, dan ibu". Ringkasan wizard: Istri, Anak lk ×2, Anak pr, Ayah, Ibu. Hero Hasil: "Istri, 2 Anak laki-laki, Anak perempuan, Ayah, Ibu". | Dari satu kasus, buka tiap tempat. | Tidak ada pegangan visual saat berpindah layar; menambah beban cari. | Satu urutan tetap (pasangan, keturunan, orang tua, kerabat) di semua tempat. | D2, B4 | ✅ teks tiap tempat (bagian 4.5) |
| KC-021 | 🟡 | Langkah demi langkah (teks, Sinema), Hasil, wizard | **Penyebutan orang berubah antar-tempat.** "Anak laki-laki 1/2" (tabel, pohon, Hasil), "anak laki-laki pertama/kedua" (narasi Langkah dan Sinema), "kedua anak laki-laki" (kalimat ringkas), "Anak laki-laki ×2" (ringkasan wizard), "2 Anak laki-laki" (nama kasus otomatis). | Kasus uji; Langkah demi langkah tahap 7. | Orang awam tak yakin "pertama" = "Anak laki-laki 1". | Satu bentuk yang bisa dicari. | D2, A1 | ✅ teks tahap 3 dan 7 Langkah; (mirip HSL-045 untuk adegan penutup) |
| KC-022 | 🟡 | Hasil, daftar "Siapa dapat berapa?" | **Tombol "Fardh atau Saham" menamai pecahan anak (ashabah) sebagai fardh.** Pada mode "Fardh", Anak laki-laki 13/60 dan Anak perempuan 13/120 ditampilkan di bawah label itu, padahal tabel di bawahnya menulis "Ashabah, sisa, dibagi bersama" dan Langkah menjelaskan tidak punya bagian pasti. | Hasil kasus uji, bandingkan daftar dan tabel. | Menyiratkan salah arti istilah fikih (A2/D3). | Ganti label menjadi "Pecahan" atau tampilkan "sisa" untuk ashabah. | D3, A2, H2 | ✅ teks daftar vs tabel |
| KC-023 | 🟡 | Langkah demi langkah, tahap 1-2 | **Pohon di panel sudah menampilkan semua pecahan dan rupiah akhir sementara tabel di sebelahnya masih "?".** Pada "Harta yang dibagi" pohon sudah memuat "Istri 1/8 Rp 87.500.000 … Anak laki-laki 1 13/60 Rp 151.666.666"; tabel baru mengisi bertahap. Jawaban bocor sebelum dijelaskan. | Hasil → Langkah demi langkah → tahap 1. | Merusak urutan konkret→abstrak dan rasa "menemukan sendiri". | Pohon ikut diisi bertahap seperti tabel, atau disembunyikan sampai tahap akhir. | D1, prinsip 4 | ✅ teks tahap 1 langkah 1-3 |

### 3b. Tempat baru untuk butir lama (bukan butir baru)
- **HSL-017**: tambah Ubah nama kasus, Ubah harta, konfirmasi "Reset skenario?", konfirmasi "Hapus kasus ini?" (Kasusmu), Langkah demi langkah, Lembar dalil (390). Laci Belajar → KC-006.
- **VIS-005 / HSL-026**: terbukti di 1280; akar di `DialogMadzhab.tsx:21-22` (KC-005).
- **GAY-030**: sama untuk Reset, Buka kasus, Hapus Kasusmu, Kosongkan, Reset progres (KC-009).
- **CPY-004**: Hasil hero "bersih dari **utang**" vs rincian "**hutang** Rp 50.000.000" vs Langkah "Hutang" dan wizard langkah 2 "Ada **utang**, biaya pemakaman…" dengan isian berlabel "Hutang" di layar yang sama.
- **HSL-066**: juga di narasi teks Langkah demi langkah ("Rp116.666.666", "Rp750.000.000").
- **HSL-004**: kartu "Bandingkan madzhab" → dialog "Pilih madzhab" tanpa perbandingan (1280).
- **LAB-016 / LAB-015**: mengubah `langkah/3` menjadi `langkah/1` di alamat (hashchange) tidak mengubah layar, tetap langkah 3 sementara URL menulis langkah 1; Back sesudahnya kembali ke `langkah/3`.
- **LAB-098**: wizard sungguhan memakai konfirmasi "Hapus Anak perempuan 1?" (bahaya) sementara penghitung "−" di pintu cepat tidak (lihat KC-012).

### 3c. Peluang UX
| ID | Sev | Di bagian mana | Masalahnya | Saran | Bukti |
|---|---|---|---|---|---|
| KC-024 | 💡 | Seluruh aksi destruktif | Mesin Urungkan (`pulihkanKasus`) sudah ada tetapi hanya dipakai satu dari delapan aksi hapus/reset. | Pakai toast Urungkan untuk hapus di Kasusmu, hapus orang, kosongkan, Reset skenario; konfirmasi dialog hanya untuk yang tak bisa diurungkan. | 🧾 `Aplikasi.tsx:121-135`, `kasusmu.ts:54-85` |
| KC-025 | 💡 | Dialog di HP | Satu komponen dialog yang mendorong satu entri riwayat, mengunci gulir, menaruh fokus dan mengembalikannya, memperlakukan scrim sama, menyimpan Enter/Esc sama, menutup KC-001..008 sekaligus (v2 bagian 7 sudah mengusulkan sebagian). | Hapus tiga keluarga komponen (`.konfirmasi`, `.modal-latar`, laci) menjadi satu. | 🧾 `ui/Dialog.tsx`, `ui/Laci.tsx`, `hasil/Modal*.tsx` |

## 4. Penilaian laboratorium dan awam (khusus areaku)
Hasil hitungan **konsisten**: enam orang, angka sama di sembilan tempat (4.5). Yang tidak konsisten adalah cara aplikasi berperilaku di sekeliling angka itu: ada tiga keluarga dialog yang masing-masing punya aturan sendiri untuk Esc, scrim, fokus, gulir, dan tombol; dua versi dialog hapus untuk satu aksi; dan tiga jalur input yang menanyakan hal yang sama dengan kata dan urutan berbeda. Bagi orang awam efeknya halus tetapi nyata: "tombol hitam" kadang berarti aman dan kadang berarti lanjut, dan klik di luar kadang menutup, kadang tidak, kadang membuang isian.

| Klaim artikel / prinsip | Kenyataan | Status |
|---|---|---|
| Satu sumber angka (prinsip 5) | Rupiah dan pecahan tiap orang identik di Hasil, tabel, pohon, Sinema, Langkah, pohon penuh, teks Bagikan, Pohon → Ekspor (4.5) | ✅ |
| Salah itu informatif, dapat dibatalkan | Hapus kasus dari Hasil bisa diurungkan, dari Kasusmu tidak; Reset tanpa umpan (KC-011, KC-012) | ⚠️ |
| Bisa dicoba ("bagaimana kalau") | Ganti madzhab dan Ubah harta langsung memakai hasil baru tanpa kembalikan (HSL-002); scrim membuang isian (KC-003) | ⚠️ |
| Tiga jalur input setara | Hasil sama, pertanyaan dan kata berbeda (4.4); jalur ketiga (simpul pohon) tak bisa dijalankan (LAB-079) | ⚠️ |
| Berlapis, istilah belakangan | Pohon Langkah membocorkan angka akhir di tahap 1 (KC-023) | ⚠️ |

### 4.1 Matriks dialog, laci, panel, menu, tooltip
✅ = diuji di browser; 🧾 = dibaca di kode saja. Kolom Back: perilaku Back peramban dengan elemen terbuka (semua ✅ sama: tak ada entri riwayat, meninggalkan halaman, KC-007).

| Komponen | Judul | Esc | X | Scrim | Fokus awal | Fokus kembali | Gulir latar | Tombol (kiri / kanan) |
|---|---|---|---|---|---|---|---|---|
| Lembar Bagikan ✅ | "Bagikan hasil ini" (labelledby) | menutup (stopPropagation) | tautan "Tutup" atas | menutup | Tutup | pemicu | tidak dikunci | (kartu aksi: Kirim, Salin, Unduh, Hapus) |
| Modal orang ✅ | labelledby `judul-modal` (id tetap) | menutup (document) | X ikon + "Oke, paham" | menutup | X | **BODY** | tidak dikunci | "Ubah jumlah" tautan / "Oke, paham" primer |
| Ubah harta ✅ | aria-label | menutup | tidak ada | menutup (**buang isian**) | isian | **BODY** | tidak dikunci | Batal ghost / Simpan primer |
| Ubah jumlah 🧾 | aria-label | menutup | tidak ada | menutup | tidak diatur | tidak ada kode | tidak dikunci | "Selesai" primer |
| Pilih pembulatan ✅ | aria-label | menutup + perangkap Tab | tautan "Tutup" bawah | menutup | pilihan terpilih | pemicu | tidak dikunci | "Tutup" tautan |
| Panel KHI ✅ | labelledby | menutup | tautan "Tutup" atas | menutup | Tutup | pemicu | tidak dikunci | (informasi) |
| Lembar dalil (390) ✅ | labelledby | menutup | X ikon + "Buka di Rujukan" | menutup | X (`autoFocus`) | **BODY** | tidak dikunci | — |
| Langkah demi langkah ✅ | aria-label | menutup bertingkat (lapisan, Lainnya, lalu dialog) | X ikon | n/a (layar penuh) | X | **BODY** | **dikunci** | Kembali / Lanjut |
| Pohon layar penuh ✅ | aria-label | menutup (tidak bila ada `.modal-latar`) | X ikon | n/a | X | pemicu | **dikunci** | Menu Bagikan |
| **Pilih madzhab** ✅ | labelledby | **tidak menutup** (fokus di luar) | tidak ada | **tidak menutup** | **tidak ada** | (tak pernah pindah) | tidak dikunci | Batal sekunder / Pakai primer |
| Beri nama kasus ✅ | labelledby | menutup | tidak ada | tidak menutup | isian terpilih | **BODY** | tidak dikunci | Batal sekunder / Simpan primer |
| Tambah anak 🧾 | labelledby | hanya bila fokus di dalam | tidak ada | tidak menutup | tidak diatur | tidak ada kode | tidak dikunci | Batal sekunder / Simpan primer |
| Bagikan tautan 🧾 | labelledby | hanya bila fokus di dalam | X ikon | menutup (mousedown) | tidak diatur | tidak ada kode | tidak dikunci | Batal/Simpan lalu konfirmasi |
| Konfirmasi (DialogKonfirmasi) ✅ | `alertdialog`, labelledby+describedby | menutup | tidak ada | tidak menutup | Batal | **BODY** | tidak dikunci | non-bahaya: Batal primer / lanjut sekunder; bahaya: Batal tautan / merah |
| Dialog keadaan/janin 🧾 | labelledby | menutup | tidak ada | tidak menutup | pilihan pertama | tidak ada kode | tidak dikunci | — |
| Laci Belajar (390) ✅ | `<aside>` aria-label | menutup | X ikon | tirai menutup | X | **tersangkut tombol tak terlihat** | tidak dikunci | — |
| Tur ✅ | `dialog` aria-label | menutup | — | tirai = selesai | Lanjut | **BODY** | tidak dikunci | Lanjut |
| Popover Lonceng ✅ | `dialog` aria-label | menutup | — | tanpa scrim, klik luar menutup | tetap di pemicu | pemicu | tidak dikunci | — |
| Popover "Gerak dan suara" ✅ | — | menutup | — | klik luar menutup | tetap di pemicu | pemicu | tidak dikunci | — |
| Menu Bagikan (Pohon penuh) ✅ | `menu` | menutup | — | klik luar | **tidak pindah** | tidak diatur | n/a | Ekspor, Cetak |
| Menu simpul/akun 🧾 | `menu` | menutup (stopPropagation) | — | klik luar | butir pertama + panah | tidak diatur | n/a | — |
| Tooltip 🧾 | `tooltip` | menutup (HSL-180: juga menutup dialog) | — | — | — | — | — | — |
| Profil, Persetujuan 🧾 | aria-label | Profil menutup; Persetujuan tidak (sengaja) | tidak ada | Profil menutup; Persetujuan tidak | tidak diatur | tidak ada kode | tidak dikunci | — |

Penyimpang dari mayoritas: gulir terkunci (hanya 2 dari 20), scrim (dua keluarga), Esc/fokus awal (Pilih madzhab, Tambah anak, Bagikan tautan), fokus kembali (hanya 4 dari 13 yang benar).

### 4.2 Aksi destruktif
| Aksi | Konfirmasi | Gaya tombol | Kata tombol lanjut | Urungkan | Setara? |
|---|---|---|---|---|---|
| Hapus kasus (Hasil, lewat Bagikan) | ya, `alertdialog` | bahaya (Batal tautan, merah) | Hapus | toast Urungkan | patokan |
| Hapus kasus (Kasusmu/Lab) | ya, `dialog` | Batal primer, Hapus sekunder | Hapus | tidak, "tidak bisa dikembalikan" | tidak (KC-011) |
| Hapus semua yang sementara | ya | non-bahaya | Hapus semua | tidak | tidak |
| Hapus orang (wizard sungguhan) | ya, `alertdialog` | bahaya | Hapus | tidak | sebagian |
| Kurangi penghitung (pintu cepat) | **tidak** | — | — | tidak | tidak (LAB-098) |
| Hapus janin | ya | non-bahaya | Ya, hapus | tidak | tidak |
| Kosongkan harta/kewajiban | ya | non-bahaya | Kosongkan | tidak | tidak |
| Reset skenario | ya | Batal primer, Reset sekunder | Reset | tidak (kasus tersimpan) | tidak |
| Reset progres Belajar | ya + ketik kata | **non-bahaya** | Reset progres | tidak | tidak (terlalu ringan untuk bobotnya) |
| Hapus akun | ya + ketik kata | bahaya | Hapus akun | tidak | patokan berat |
| Buka jawaban (Latihan, hangus) | ya + ketik kata | bahaya | label khusus | tidak | patokan |
| Ganti madzhab | **tidak** | — | Pakai | tidak | tidak |
| Keluar wizard (Penjaga) | ya | Batal primer, aksi sekunder | Pindah / Tetap keluar | n/a | ya |
| Buka kasus lain (Kasusmu) | ya (padahal tak merusak) | Batal primer, Buka sekunder | Buka | n/a | berlebihan |

### 4.3 Umpan balik aksi setara
| Aksi | Umpan | Tempat |
|---|---|---|
| Salin teks hasil | toast "Teks disalin", lembar tetap terbuka | Hasil, lembar Bagikan ✅ |
| Gagal salin | toast "gagal salin" | Hasil 🧾 |
| Salin tautan | ikon centang + kata "Tersalin" inline | DialogBagikan 🧾 |
| Gagal salin tautan | **diam** | DialogBagikan 🧾 `catch { setTersalin(false) }` |
| Simpan nama | tanpa toast; nama + jam "Tersimpan" berubah | Hasil ✅ |
| Simpan harta | tanpa toast; angka berubah | Hasil 🧾 |
| Simpan bagikan | status inline "Tautan aktif" | DialogBagikan 🧾 |
| Hapus kasus | toast + Urungkan | Aplikasi ✅/🧾 |
| Reset, ganti madzhab, tambah orang, Unduh | tanpa umpan | ✅/🧾 |
| Impor berkas | tidak diuji | — |

### 4.4 Tiga jalur input, keluarga yang sama
Jalur ketiga (mengisi dari simpul pohon) tidak dapat dijalankan (LAB-079), jadi dibandingkan dua jalur.

| Aspek | Pintu cepat ("Belajar atau latihan soal") | Wizard sungguhan ("Kasus keluarga sungguhan") |
|---|---|---|
| Langkah 1 | hanya jenis kelamin | jenis kelamin + nama + tahun + "sudah dibagi?" wajib tanpa bawaan |
| Langkah 3 bentuk | satu layar: penghitung Istri, Anak laki-laki, Anak perempuan, Ayah, Ibu + "Kerabat lain" | lima kartu berurutan: Istri → Anak → Orang tua → Hal lain → Kamu |
| Label anak | "Anak laki-laki", "Anak perempuan" | "Laki-laki", "Perempuan"; "Anak perempuan 1" (KC-015) |
| Status orang | tidak ditanya | "Keadaannya sekarang? Masih hidup / Sudah meninggal / Belum tahu" + Hapus per orang |
| Janin | pertanyaan "ada yang sedang hamil?" di layar | tidak terlihat dalam kartu yang diuji (👀) |
| Beda agama/pembunuhan | langkah 4, "ikut menyebabkan kematian" | langkah 3 "Hal lain", "terlibat dalam kematiannya" (KC-016) |
| Pertanyaan lanjutan | tidak | "hilang tanpa kabar?", "ada istri dicerai?" |
| Periksa | ringkasan + Harta yang dibagi Rp 750 jt (KC-017) | "Kisah harta almarhum" tanpa uang (KC-018) |
| Tombol akhir | Lihat hasil | Ya, benar. Hitung |
| Hasil | identik | identik |

### 4.5 D1/D2: satu kasus di tiap tempat (pewaris laki-laki; istri, ibu, ayah, 2 anak lk, 1 anak pr; harta Rp 750 jt; hutang Rp 50 jt; dibagi Rp 700 jt)
| Tempat | Harta | Istri | Ibu | Ayah | Anak lk 1 / 2 | Anak pr | Selisih | Label / catatan |
|---|---|---|---|---|---|---|---|---|
| Hasil, daftar | "Harta dibagi 700.000.000" | 1/8 · 87.500.000 | 1/6 · 116.666.666 | 1/6 · 116.666.666 | 13/60 · 151.666.666 (×2) | 13/120 · 75.833.333 | "Sisa pembulatan Rp 1" lalu "Rp 3" | "Fardh" di atas pecahan anak (KC-022) |
| Hasil, tabel | 700.000.000 | 3 → 15 | 4 → 20 | 4 → 20 | 13 → 26 / 26 (Ashabah) | 13 | "Jumlah 699.999.997" | benar |
| Pohon (Hasil, penuh) | tampil per orang | sama | sama | sama | sama | sama | — | urutan Ayah, Ibu, Istri |
| Langkah teks | Harta kotor 750 / Hutang 50 / dibagi 700 ("Hutang") | 15/120 · Rp87.500.000 | 20/120 | 20/120 | 26/120 × 2 | 13/120 | "selisih Rp3" | "pertama/kedua"; "Rp…" tanpa spasi (HSL-066) |
| Sinema | sama dengan Langkah (adegan akhir hanya pecahan, HSL-045) | sama | sama | sama | sama | sama | sama | ayah di urutan terakhir |
| Pohon di Langkah | sudah terisi sejak tahap 1 | sama | sama | sama | sama | sama | — | KC-023 |
| Pesan Bagikan / Pohon → Ekspor | "Harta yang dibagi: Rp 700.000.000" (tanpa 750/50) | 1/8 = 87.500.000 | 1/6 = 116.666.666 | 1/6 = 116.666.666 | 13/60 = 151.666.666 ×2 | 13/120 = 75.833.333 | **tidak disebut** | "buka tautan hasil" tanpa tautan (HSL-018) |
| Kartu Kasusmu | **Rp 750.000.000** tanpa label (KC-019) | — | — | — | — | — | — | kotor, bukan dibagi |
| Periksa (pintu cepat) | "Harta yang dibagi **750.000.000**" vs samping 700 (KC-017) | — | — | — | — | — | — | — |
| Periksa → tabel (Latihan) | tidak diuji | | | | | | | lihat bagian 6 |

Semua angka rupiah per orang identik (D1 lulus). Perbedaan hanya pada label, bentuk pecahan (13/60 vs 26/120), pembulatan "selisih" vs "sisa pembulatan", dan harta yang disebut di tiap tempat.

## 5. Yang sudah berjalan baik
- Angka per orang identik di sembilan tempat dan di kedua jalur input.
- Lembar Bagikan, Pilih pembulatan, Panel KHI, dan Pohon layar penuh adalah contoh yang benar (Esc, fokus awal, fokus kembali).
- Pilih pembulatan satu-satunya dialog dengan perangkap fokus (`KartuPembagian.tsx:196-201`).
- Esc bertingkat benar: lembar teratas ditutup lebih dulu, lalu pohon (`PohonLayarPenuh.tsx:68-70`, `LembarBagikan.tsx:38`).
- `DialogKonfirmasi` menaruh fokus awal di Batal dan memakai `alertdialog` dengan `describedby`.
- Hapus kasus dari Hasil: konfirmasi bahaya + toast Urungkan; hapus orang di wizard sungguhan: konfirmasi bahaya.
- Toast "Teks disalin" berada di atas lembar (z 75 vs 60) dan terbaca sebagai `role=status`.
- Popover Lonceng dan "Gerak dan suara" menjaga fokus di pemicu dan Esc menutup.

## 6. Yang belum bisa diuji (alasan, yang dibutuhkan)
- **DialogBagikan (tautan, email), ModalProfil, menu akun, Hapus akun**: butuh login; hanya dibaca di kode (KC-005 untuk DialogBagikan perlu dibuktikan setelah login).
- **DialogPersetujuan**: tidak muncul untuk tamu.
- **Jalur ketiga (simpul pohon, kanvas)**: simpul tidak bisa diketuk (LAB-079), jadi urutan pertanyaan dan kata menu tidak bisa dibandingkan.
- **Pertanyaan hamil di wizard sungguhan**: tidak terlihat untuk istri hidup; mungkin muncul pada syarat lain (LAB-021/022 menyebut kartu hamil). 👀 perlu dicek apakah jalur ini tidak menanyakan hamil sama sekali.
- **Impor berkas, unduh file, cetak, Kirim ke WhatsApp**: tak bisa dilakukan di panel ini.
- **"Periksa → tabel" di Latihan**: kasus yang diminta bukan soal; tabel Latihan memakai kasus siap pakai, jadi D1 untuk kasus uji ini tidak ada padanannya.
- **Perangkap Tab, `inert`, pembaca layar**: sudah ada di HSL-042; tidak diulang.
- **360/768**: hanya 1280 dan 390 (laci); matriks di lebar lain tidak diulang.

**Status: HABIS untuk cakupan C dan D1/D2** (semua dialog yang terjangkau tamu sudah disisir; sisanya terdaftar di atas). Jumlah di bawah ±120 karena cakupan ini bersifat lintas-komponen; satu akar masalah tidak dipecah.
