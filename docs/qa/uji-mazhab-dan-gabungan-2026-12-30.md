# Uji isian → hasil: empat mazhab dan kasus gabungan (2026-12-30)

Berkas uji: `apps/web/src/isian/__tests__/mazhabDanGabungan.test.ts`. Isinya **40 susunan keluarga, 144 uji**: 138 lulus biasa dan 6 `it.fails` (temuan T1–T4; keenamnya sudah dicek gagal karena alasan yang tertulis). `pnpm typecheck` lulus. Uji repo lain tidak dijalankan.

Cara uji: isian diisi lewat `isi`/`lengkapi`, perubahan lewat fungsi isian yang sama dengan layar (hamil, khuntsa, hilang, wafat bersamaan), lalu `jalankan`. Mazhab selain Syafi'i dipasang sesudah isian selesai, seperti di layar Hasil. Tampilan React tidak dirender.

**Tidak ditemukan salah hitung** pada susunan yang dikerjakan engine, dibandingkan dengan hitungan tangan dari KB. Satu-satunya jalur angka yang bisa salah diam-diam adalah T1. Sisanya penolakan berlebih, celah KB/engine, dan tampilan.

## A. Temuan pasti

### T1 — Ganti mazhab di Hasil tidak menanyakan orang yang baru diperlukan (parah: tinggi)

> **Diperbaiki 2026-12-30:** angka ditahan dan yang kurang ditanyakan; kolom banding mazhab ditandai "Perlu data tambahan".
- **Keluarga:** almarhum L; ayah hidup, ibu wafat lebih dulu, 1 anak lk. Isian diisi (Syafi'i), lalu pilih Hanbali.
- **Aplikasi:** ayah 1/6, anak 5/6. Padahal `kakekNenek:PEWARIS` belum dijawab (nenek dari ayah tidak pernah ditanya di Syafi'i).
- **Menurut KB:** [HNB] ayah tidak menghijab ummul ab (K04-2). Bila nenek itu hidup: nenek 1/6, ayah 1/6, anak 2/3. Angka yang tampil salah dan tidak ada tandanya.
- **Berlaku juga** untuk pertanyaan lain yang baru relevan (kakek/nenek, saudara, kehamilan). Pada pertanyaan kehamilan yang muncul lagi, memilih "Tidak ada" menghapus janin yang sudah dicatat (HNF: ibu hamil + kakek + saudara berubah dari ditahan 1/6 menjadi ibu 1/3, kakek 2/3).
- **Dugaan letak:** `apps/web/src/layar/Hasil.tsx:123` (`aturMadzhab`), `:559` dan `:630` (`UBAH_KASUS` tanpa periksa kelengkapan); `apps/web/src/layar/BandingMadzhab.tsx:22-27` menghitung banding dari kasus yang sama.

### T2 — Ibu + nenek tercatat ditolak di Hanbali dan Hanafi (parah: tinggi)

> **Diperbaiki 2026-12-30:** kode baru R04-18 di KB 4.8.
- **Keluarga:** ayah, ibu, 1 anak lk, nenek dari ibu (semua hidup).
- **Aplikasi [HNB]/[HNF]:** `TIDAK_DIDUKUNG R04-9`. Syafi'i/Maliki: ayah 1/6, ibu 1/6, anak 2/3.
- **Menurut KB:** 4.8, ibu menghijab semua nenek, tanpa khilaf. Hasil keempat mazhab seharusnya sama.
- **Dugaan letak:** `packages/engine/src/stages/hajb.ts:83` memberi rujukan `R04-9` (hajb antar-nenek, yang memang khilaf) pada hajb oleh ibu.
- Ikutannya: isian Hanbali/Hanafi menanyakan nenek walaupun ibunya hidup (terlihat pada kartu kedua wafat berurutan).

### T3 — Hanafi menolak hajb biasa, mis. anak lk menghalangi cucu lk (parah: tinggi, sering terjadi)

> **Diperbaiki 2026-12-30:** kode baru R06-8 di KB 6.5 (cucu, kakek, saudara sebapak). Tersisa di Hanafi: saudara sebapak yang gugur hanya oleh saudari kandung (bersama anak perempuan, atau dua saudari kandung) masih R06-3.
- **Keluarga:** 1 anak lk + 1 cucu lk. Juga: istri + anak lk + anak pr + cucu lk; beda agama di kartu kedua.
- **Aplikasi [HNF]:** `TIDAK_DIDUKUNG R06-3`. Mazhab lain: anak 1.
- **Menurut KB:** KB 18.4 hanya mencatat beda [HNF] pada kakek sebagai penghalang saudara (K05-1). Penolakan untuk anak→cucu berasal dari rujukan yang terlalu kasar, bukan dari khilaf.
- **Dugaan letak:** `packages/engine/src/stages/hajb.ts:59-71` (semua hajb bertanda `R06-3`) dan `rulesets/gerbang.ts:30-38`.

### T4 — Orang hilang + kehamilan ditolak di Hanbali dan Hanafi (parah: sedang)
- **Keluarga:** istri hamil, 1 saudara kandung hilang.
- **Aplikasi:** `TIDAK_DIDUKUNG R02-1`. Syafi'i: istri 1/8, ditahan 7/8.
- **Menurut KB:** istri minimal 1/8 di semua kemungkinan (13a, 13b), sisanya ditahan. Penyebab penolakan: satu kemungkinan menyisakan harta untuk baitul mal, sedangkan R02-1 belum dikaji untuk [HNB]/[HNF].
- **Dugaan letak:** `packages/engine/src/stages/klasifikasi.ts:101-107` + gerbang. Sebagian ini celah KB (lihat B).

## B. KB belum memuat, atau KB memuat tetapi aplikasi belum (statusnya jelas, bukan angka salah)

| Susunan | Mazhab | Aplikasi | Catatan |
|---|---|---|---|
| radd (dengan atau tanpa pasangan) | MLK | `R09-7` | KB K09-1: baitul mal; belum dihitung. Akibatnya Maliki juga menolak gharqa + hilang/khuntsa dan wafat berurutan + hilang/khuntsa |
| pasangan saja | HNB, HNF / MLK | `R02-1` / `R09-9` | tujuan sisa belum dikaji |
| ada pembunuh (kartu mana pun) | HNB, HNF, MLK | `R02-9` | K02-1 ditunda (keputusan 2026-09-29) |
| dzawil arham | HNF, MLK | `K14-2` | metode belum didukung |
| dzawil arham + pasangan | HNB, HNF, MLK | `R14-3` (+`R14-4`, `R09-9`) | [HNB] tanpa pasangan bisa, dengan pasangan ditolak |
| wafat bersamaan + berurutan (nenek wafat sesudah) | HNF, MLK | `R14-4` | tidak ada dzawil arham di keluarga ini; asal rujukan `R14-4` belum ditelusuri, mungkin kelas yang sama dengan T3 |

## C. Tampilan dan perilaku (bukan angka)

- **Banding mazhab tidak jalan untuk semua kasus khusus** (sedang). `apps/web/src/layar/BandingMadzhab.tsx:22-27` mengembalikan `null` bila jenis hasil bukan `biasa`, sehingga munasakhat, taqdir, dan gharqa selalu "tidak lengkap" walaupun keempat mazhab bisa menghitungnya. Temuan dari membaca kode, tidak diuji dengan render.
- **Almarhum kedua tanpa ahli waris membuat seluruh kasus ditolak** (rendah). Istri + 1 anak (bukan anak istri itu) yang wafat sesudahnya: `TIDAK_DIDUKUNG R02-1 "Tidak ada ahli waris; harta ke baitul mal"` di keempat mazhab. Bagian istri dari harta pertama ikut tidak tampil. Untuk almarhum pertama, sisa ke baitul mal ditampilkan.
- **Kakek/nenek buyut tidak pernah ditanya** (sudah tercatat di daftar kasus, butir 16); tidak diuji ulang.

## Yang cocok dengan KB

Musyarrakah, kakek + saudara, akdariyyah, mu'addah, radd (SYF/HNB/HNF), nenek dari ayah saat ayah hidup (bila ditanya), dzawil arham SYF/HNB, janin 1/2/tak terbatas/ditahan semua, khuntsa (termasuk bersama kakek, akdariyyah, janin), mafqud, wafat berurutan + janin/hilang/khuntsa/dzawil arham, wafat bersamaan + janin/hilang/khuntsa/mantan istri hamil, tilad [HNB], beda agama dan penyebab wafat di kartu kedua.

## Belum diuji

- Nominal rupiah, pembulatan, wasiat > 1/3, hutang: hanya pecahan yang dibandingkan.
- K03-1, K04-1 (nenek jauh), K04-3 (dua qarabah), K02-3 (talak ba'in): tidak ditemukan cara mencapainya lewat isian.
- Gharqa keadaan 5 (menunggu ingatan), tiga almarhum atau lebih, kombinasi tiga unsur.
- Teks penjelasan dan narasi di layar Hasil; render React.
