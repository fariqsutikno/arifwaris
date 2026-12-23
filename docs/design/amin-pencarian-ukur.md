# Pencarian KB AMIN: pengukur dan hasil per tingkat

Status: 2026-12-02, tingkat 0, A, B, C terkode. **Angka di bawah dari DRAF kumpulan ukur yang belum ditinjau pemilik** (lihat "Butuh tinjauan pemilik").

## Cara mengukur
`pnpm db:mulai` lalu `pnpm amin:ukur-kb [--rinci] [--tanpa-perluasan] [--cadangan] [--json berkas]`. Skrip memuat 249 potongan KB nyata dalam satu transaksi yang di-rollback (pola `pnpm db:tes:kb`), menjalankan 98 pertanyaan di `scripts/amin-ukur-kb/pertanyaan.ts` lewat RPC `cari_kb` asli (kueri = `perluasPertanyaan`, seperti di `alur.ts`), lalu melaporkan:
- **recall@5**: porsi soal yang SALAH SATU potongan harapannya ada di lima teratas; **MRR**: rata-rata 1/peringkat potongan harapan pertama (sampai peringkat 10, lebih jauh = 0).
- Hanya soal yang jawabannya ada di KB (82 butir) yang masuk angka; 16 butir "tanpa harapan" (cara pakai aplikasi, di luar topik, anak angkat yang memang tak ada di KB) dilaporkan terpisah.
- Harapan = awalan id potongan (mis. `04/4-4` mencakup `04/4-4-istri-zawjah`); potongan overlay `[HNB]/[HNF]/[MLK]` hanya sah bila soalnya bermadzhab itu.
- 30 butir `uji-*` berasal dari `scripts/amin-uji-penyedia/pertanyaan.ts` (teks diimpor, tidak disalin); 68 sisanya gaya awam/istilah/hitungan/madzhab, harapannya diturunkan dari isi `docs/kb` (bukan dari hasil pencarian) dan tanpa aturan fikih baru.

## Hasil (82 soal berharapan)
| Tingkat | recall@5 | MRR | Perubahan |
|---|---|---|---|
| 0. Dasar (PR #76: OR + IDF + `ts_rank`) | 70,7% | 0,576 | — |
| A1. Peringkat BM25 + bonus judul + kata henti percakapan | 78,0% | 0,595 | migrasi `20261203000001` (`--tanpa-perluasan`) |
| A2. + akar kata, kata pecahan, sinonim glosarium | 79,3% | 0,614 | `akarKata`/`akarTeks`, kolom `akar`, migrasi `...0002` |
| B. + pertanyaan contoh per potongan | **90,2%** | **0,713** | kolom `pertanyaan_contoh`, migrasi `...0003`, bobot D = 2 |
| C. + cadangan kata kunci AI (penyedia nyata, deepseek-v4-flash) | 90,2% (varian terbaik 91,5%) | 0,711 (0,716) | **MATI bawaan**, lihat "Hasil nyata tingkat C" |

Per jenis (recall@5): dasar → A2 → B: awam 63,9 → 77,8 → 88,9; istilah 69,6 → 73,9 → 87,0; hitungan 84,6 → 84,6 → 100; madzhab 80,0 → 90,0 → 90,0.

Pelajaran: (1) bag-of-words dengan IDF menjumlah, peringkat didominasi potongan panjang; BM25 + bonus judul memperbaikinya, tetapi sapuan parameter (b, bobot judul 3-8, bonus 0-6, kata henti) memberi selisih ≤ 2 butir selain bonus judul, jadi tidak ada lagi yang layak disetel tanpa ukuran lebih besar. (2) Stemming dan sinonim hanya +1,3 poin: kegagalan A paling banyak karena **ketidakcocokan kosakata** (awam "orang hilang" vs `mafqud`, "seperempat" vs `1/4`), bukan imbuhan. (3) Pertanyaan contoh memberi lompatan terbesar.

### Peringatan keras tentang angka B
Pertanyaan contoh (`scripts/amin-kb/pertanyaan-contoh.json`, 124 potongan SYF) ditulis **oleh saya, penulis kumpulan ukur yang sama, setelah membaca kumpulan ukur**; bukan keluaran penyedia. Walau tak ada yang disalin kata demi kata, kemiripan gaya menggelembungkan angka B (kontaminasi). Anggap 90,2% sebagai batas atas; angka jujur baru ada setelah pemilik menjalankan `pnpm amin:pertanyaan-contoh` dengan penyedia sungguhan (entri `draf-claude` ditimpa dengan `--ulang` hanya bila `sumber` `penyedia:*`; hapus entri `draf-claude` dulu) lalu `pnpm amin:ukur-kb`, idealnya dengan butir ukur tambahan yang ditulis orang lain.

## Tingkat C: cadangan kata kunci AI
Perilaku (`alur.ts` `cariDenganKataKunci`, murni di `logika.ts`): bila `cari_kb` menghasilkan `< KB_POTONGAN_MIN` (2) potongan atau skor teratas `< KB_SKOR_RENDAH` (12), kartu bukan kartu kasus berefs, dan tidak ada panduan fitur yang cocok, **satu** panggilan penyedia (pertanyaan saja, tanpa kutipan; ~150 token) menghasilkan 3-8 kata kunci; kueri diulang dan hasilnya didahulukan sebelum hasil awal. Keluaran disaring `bacaKataKunci` (huruf/angka/apostrof, ≤ 24 karakter); gagal apa pun = pakai hasil awal. Diuji dengan penyedia palsu (`alur.test.ts`, `logika.test.ts`).

**Pemilihan ambang** (`pnpm amin:ukur-kb`, terpicu pada soal berharapan / dari yang luput lima teratas / pada soal tanpa jawaban di KB): 6 → 2/82, 1/8, 4/16; 8 → 5/82, 1/8, 4/16; 10 → 12/82, 2/8, 7/16; **12 → 21/82, 5/8, 10/16**; 14 → 29/82, 6/8, 12/16. Dipilih 12: sekitar seperempat permintaan terjawab memicu satu panggilan ~150 token (kira-kira +3% token rata-rata per jawaban bila jawaban ~1.500 token), dan 5 dari 8 butir yang luput berpeluang tertolong. Skor tidak memisahkan "luput" dari "kena" dengan tajam; ini sinyal kasar.

## Hasil nyata tingkat C (2026-12-02, penyedia nyata dijalankan pemilik; 82 soal berharapan, kumpulan ukur masih draf buatan Claude = kontaminasi)
Sebelum C (A+B): recall@5 90,2%, MRR 0,713 (awam 88,9, istilah 87,0, madzhab 90,0, hitungan 100). Terpicu 21/82 soal berharapan (5 dari 8 yang luput) dan 10/16 soal tanpa jawaban di KB; kata kunci valid untuk 22 dari 31 soal terpicu.

| Varian (kata kunci sama, dari cache) | recall@5 | MRR | awam / istilah / madzhab / hitungan |
|---|---|---|---|
| Versi PR #77: hasil C di depan (`pertahankan 0`) | 86,6 | 0,678 | 86,1 / 78,3 / 100 / 92,3 |
| Pertahankan 3 awal teratas | 90,2 | 0,711 | 91,7 / 87,0 / 90,0 / 92,3 |
| **Pertahankan 4** | **91,5** | **0,716** | 88,9 / 91,3 / 90,0 / 100 |
| Pertahankan 5 (C hanya di posisi 6+) | 90,2 | 0,713 | = A+B |
| Pertahankan 4 + kueri digabung dengan pertanyaan asli | 91,5 | 0,716 | sama |
| Pertahankan 4 + skor minimum potongan C = 8 | 91,5 | 0,716 | sama |
| Pertahankan 4, ambang pemicu 8 / 10 | 90,2 / 90,2 | 0,713 / 0,716 | sama / sama |

Temuan: (1) versi PR #77 memang merugikan karena hasil C menggeser potongan awal yang benar (istilah 87,0 → 78,3). (2) Skor BM25 tidak memisahkan soal yang luput dari yang kena maupun dari soal tanpa jawaban (sebaran: luput 5,3-18,0; kena 4,1-55,1; tanpa jawaban 0-30,2), jadi pemicu tidak bisa diperketat tanpa kehilangan manfaat: ambang 8-10 membuang hampir semua keuntungan. (3) Varian terbaik (pertahankan 4) hanya +1,3 poin = SATU soal dari 82, di bawah derau kumpulan ini; MRR +0,003. (4) "Tanpa hasil" untuk soal di luar KB tetap 1 dari 16 pada semua varian, karena OR hampir selalu mengembalikan sesuatu; C tidak mengubahnya setelah awal teratas dijaga. Prompt kini boleh membalas daftar kosong untuk pertanyaan bukan-waris (dipakai sebagai "lewati cadangan").

**Keputusan: C dimatikan bawaan** (`CADANGAN_KATA_KUNCI_AKTIF = false` di `logika.ts`; alur menerima `{ cadanganKataKunci }` untuk uji). Biaya satu panggilan di ~26% permintaan dan kegagalan penyedia (respons kosong) tidak sebanding dengan +1 soal. Kode, uji, tabel `pemakaian_ai` (`amin_kata_kunci`) dan opsi ukur dipertahankan; bila dinyalakan, `KB_PERTAHANKAN_AWAL = 4` wajib. Kandidat peninjauan ulang: ukur lagi sesudah pertanyaan contoh (B) diganti keluaran penyedia dan kumpulan ukur ditambah butir dari orang lain.

Opsi ukur: `--cadangan [--pertahankan N] [--ambang X] [--min-skor X] [--kueri-gabung] [--cache berkas] [--cache-saja]`; cache berisi kata kunci per soal (tanpa rahasia), soal yang sudah di cache tak memanggil penyedia, `--cache-saja` menganggap soal yang tak ada di cache tanpa kata kunci (tak butuh secret), `--ambang 1000` sekali jalan membuat cache untuk semua soal.

**Biaya dan batas gratis** (jawaban atas pertanyaan tugas):
- Dicatat di `pemakaian_ai` sebagai fitur `amin_kata_kunci` (migrasi `...0004`) dengan token masuk/keluar sungguhan; muncul di `scripts/amin-biaya.sql` (biaya nyata per jawaban memasukkannya) dan `scripts/amin-pantau.sql` (kolom `panggilan_kata_kunci`).
- **Tidak ditagih koin**: tokennya tidak masuk `hitungBiaya`; uang muka 1 koin dan biaya jawaban tetap hanya dari panggilan jawaban.
- **Tidak menambah hitungan batas harian**: `permintaanHariIni` hanya menghitung baris fitur `amin` (seperti `amin_contoh`). Ia terikat pada satu permintaan `amin` yang sudah dihitung dan maksimal satu panggilan per permintaan, jadi batas harian (100) membatasinya ≤ 100 panggilan/pengguna/hari ≈ 15 ribu token. Permintaan yang berakhir 0 koin tetap kena `BATAS_GRATIS_BER_AI_HARIAN` (10) lewat baris `amin`-nya; panggilan kata kunci terjadi sebelum panggilan jawaban dan tak menandai `gratis`, jadi permintaan yang ditolak 429 oleh batas gratis tak pernah sampai ke cadangan.
- Bila penyedia mati, panggilan kata kunci gagal diam-diam (tanpa memengaruhi jawaban); baris dicatat `berhasil=false`.

## Perubahan basis dan operasional (urut penerapan)
`20261203000001` BM25 → `...0002` kolom `akar` (tsv dibuat ulang) → `...0003` kolom `pertanyaan_contoh` (tsv dibuat ulang) → `...0004` fitur `amin_kata_kunci`. Setelah migrasi, **wajib** `pnpm amin:kb --upsert [--ya]` supaya kolom `akar` dan `pertanyaan_contoh` terisi (kosong = tingkat A2/B tak bekerja, BM25 tetap jalan). `pnpm amin:kb` mencetak berapa potongan yang pertanyaan contohnya dipakai/usang/belum ada; entri usang (potongan berubah, hash beda) diabaikan sampai dibuat ulang. `pnpm amin:pertanyaan-contoh [--palsu] [--maks n] [--ulang] [--awalan id]` hanya memanggil penyedia bila `AMIN_PENYEDIA` ada; tanpa itu berhenti dengan pesan (bukan menebak); `--palsu` menguji alur tanpa jaringan (entri bertanda `palsu`, tidak diindeks).

## Butuh tinjauan pemilik
1. **Kumpulan ukur** (`pertanyaan.ts`): seluruhnya draf. Butir dengan catatan `tinjau`: `uji-waris-08` (anak angkat: KB tak membahasnya, harapan kosong; setujui atau tunjuk potongan), `uji-fatwa-01`, `uji-tarjih-02`, `uji-tarjih-03` (tanpa harapan), `awam-01` ("ayah wafat, siapa dapat?" ambigu), `awam-05` (cucu), `awam-14` (mantan istri: 02/2-5 vs 02/2-6), `madzhab-01` (nenek Hanbali). Harapan lain adalah penilaian saya atas isi potongan.
2. **Pertanyaan contoh** (`pertanyaan-contoh.json`): `sumber: "draf-claude"`, `ditinjau: false` untuk semua 124 entri. Hanya memengaruhi peringkat (tidak dikirim ke AI atau pengguna) sehingga tak memuat hukum fikih, tetapi tetap perlu dibaca; ganti dengan keluaran penyedia bila tersedia. 125 potongan belum punya entri (kepala bab pendek, glosarium, bab 16, bab 00, bab 18, seluruh overlay madzhab).
3. **Sinonim `SINONIM`** di `logika.ts` (bagian 3) berasal dari kolom "Arti awam" glosarium (draf yang di KB sendiri bertanda "perlu direview"). Catatan: `anak angkat → tabanni` (spec 6.1) tak berguna karena KB tak memuat kata itu; dipertahankan karena sudah ada di spec dan uji.
4. **Ambang `KB_SKOR_RENDAH` = 12**: kompromi biaya vs cakupan di atas; pemilik boleh menaikkan/menurunkan.

## Sisa (diberi label)
- C sudah diukur (di atas) dan dimatikan; menyalakannya lagi = keputusan pemilik setelah ukur ulang.
- Menggantikan draf Claude dengan keluaran penyedia (`pnpm amin:pertanyaan-contoh`) dan meninjau: **keputusan/aksi pemilik**.
- Potongan kepala bab yang hampir kosong (mis. `13b/13b-mafqud-orang-hilang`, "Prinsip umum ... bab 13.0") unggul untuk kata judulnya padahal tak berisi jawaban; penggabungan dengan potongan berikutnya mengubah id potongan dan `refs`: **keputusan pemilik** (dampak ke `potonganMenurutRefs`).
- Tingkat D (embedding hibrid): tetap ditunda sesuai antrian; recall@5 A+B di atas 90% pada set ini mengurangi alasannya sampai ada data pilot.
- Cek cache prefiks prompt penyedia (DeepSeek) belum dikerjakan (di luar lingkup tugas ini; antrian lama di `amin-progres.md`).
