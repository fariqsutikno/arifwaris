# Keputusan fikih 8 tugas QA (riset 2026-12-23)

Riset saja: kode, KB, dan tracker tidak diubah. Kutipan kitab di bawah dibaca langsung lewat MCP Shamela
(Raudhah = book 499, Sunan Kubra Baihaqi ت التركي = book 148486). [SYF] default; Lahim/Ithraa tidak dipakai sebagai posisi [SYF].

---

## T134: derajat «القاتل لا يرث» (R02-8, kuis K-03, DAL-001)

**Temuan kitab (terverifikasi):**
- Baihaqi, *as-Sunan al-Kubra* 12/455 no. 12372 (shamela:148486/7010), jalur al-Laits ← Ishaq bin 'Abdillah bin Abi Farwah ← az-Zuhri ← Humaid ← Abu Hurairah: «القاتِلُ لا يَرثُ». Baihaqi sendiri: «إسحاقُ بنُ عبدِ اللهِ لا يُحتَجُّ به، إلا أن شَواهِدَه تُقَوَيه».
- Catatan pentahqiq (hasyiah, bukan ucapan Baihaqi) di halaman yang sama: diriwayatkan Tirmidzi (2109) dan Ibnu Majah (2645, 2735) **dari jalur al-Laits yang sama**; Tirmidzi berkata «هذا حديث لا يصح، لا يعرف إلا من هذا الوجه».
- Penguat di halaman yang sama, no. 12373: atsar 'Umar «لا يَرثُ القاتِلُ خَطأً ولا عَمدًا» (dari asy-Sya'bi; takhrij pentahqiq: Daraquthni 4/120, Ibnu Abi Syaibah 31921, ad-Darimi 3127). No. 12371: «لَيسَ لِقاتِل ميراثٌ» dari Ibnu 'Abbas (Abdurrazzaq 17787, menurut pentahqiq dari ucapan Ibnu 'Abbas).
- Hadith MCP (keyword) tidak menemukan lafaz ini; tidak ada penilaian lain yang terverifikasi.

**Masalah di KB R02-8 sekarang:** baris memuat "Ibnu Majah 2645 hasan (Darussalam)" padahal 2645 adalah jalur Ishaq yang sama yang Tirmidzi nilai "لا يصح". Penilaian "hasan Darussalam" untuk 2645 tidak terverifikasi di MCP; bertentangan dengan dua penilaian di atas. Usul: hapus "Ibnu Majah 2645 hasan (Darussalam)".

**Kalimat untuk KB R02-8 (kolom isi), siap tempel:**
> «القاتل لا يرث» (at-Tirmidzi no. 2109; Ibnu Majah no. 2645, dari Abu Hurairah). **Dha'if sanadnya**: perawinya Ishaq bin 'Abdillah bin Abi Farwah «لا يحتج به», tetapi «شواهده تقويه» (Baihaqi, as-Sunan al-Kubra 12/455 · shamela:148486/7010); at-Tirmidzi: «هذا حديث لا يصح». Dikuatkan atsar 'Umar «لا يرث القاتل خطأ ولا عمدا» (Baihaqi no. 12373, halaman yang sama) dan lafaz «لَيْسَ لِقَاتِلٍ مِيرَاثٌ» (Ibnu Majah no. 2646) serta «لَيْسَ لِلْقَاتِلِ شَىْءٌ» (Abu Dawud no. 4564).

Teks mengandung "(dha'if" sehingga `KartuHadits` otomatis memberi lencana.

**Kalimat pembahasan K-03 (snapshot `soal_kuis` K-03), siap pakai:**
> Tidak mewarisi. Menurut madzhab Syafi'i semua bentuk pembunuhan menghalangi waris, termasuk yang tidak sengaja dan yang terjadi lewat sebab (Raudhah 6/31). Dalilnya hadits «القاتل لا يرث», yang sanadnya dha'if tetapi dikuatkan riwayat lain, termasuk ucapan 'Umar: «لا يرث القاتل خطأ ولا عمدا».

Rujukan: R02-8, R02-9. Kutipan Raudhah 6/31 (shamela:499/2320) terverifikasi: «وسواء كان القتل عمدا أو خطأ ... أو بالسبب كمن حفر بئرا عدوانا».

**File:** `docs/kb/02_asas_kewarisan.md` baris R02-8 (pemilik KB/tim, lewat alur KB); entri K-03 lewat portal admin; snapshot ikut sinkron.
**Status: siap dikerjakan** (isi KB dari kitab, bukan karangan; tunggu agen KB bebas karena larangan sentuh KB di fase ini).

---

## T213: pelajaran 2-2, kuis K-03, pelajaran 15-2 (BLJ-043, BLJ-044)

### 2-2 dan K-03: isi fikih BENAR, hanya penyajian
Dicek ke KB dan Raudhah:
- "Lalai menyebabkan kematian → tidak mewarisi" sesuai R02-9 (Raudhah 6/31: khatha' dan tasabbub menghalangi).
- Contoh Bu Salma: ibu 1/3 karena adik pembunuh dianggap tidak ada dan tidak menghijab (KB 06, hajb bil awshaf). Angka 3/2/1 dari 6 benar.
- Kunci K-03 "Tidak mewarisi" benar.

Perbaikan kalimat (BLJ-043):
| Tempat | Sekarang | Ganti dengan |
|---|---|---|
| `konten/materi/modul-02/2-2-penghalang-waris.md`, awal bagian "Adik yang tidak masuk daftar" | (tidak ada catatan) | Tambah kalimat pertama: "Contoh berikut fiktif dan dipilih hanya untuk memahami aturan." |
| K-03 pertanyaan | "Seorang anak tidak sengaja menyebabkan ayahnya wafat dalam kecelakaan. Menurut madzhab Syafi'i, apakah ia mewarisi ayahnya?" | "Contoh fiktif: Pak Darman wafat dalam kecelakaan yang tidak sengaja disebabkan oleh keponakannya, yang juga ahli warisnya. Menurut madzhab Syafi'i, apakah keponakan itu mewarisi Pak Darman?" |

Catatan untuk K-03 versi baru: keponakan (anak saudara laki-laki) memang ahli waris bila tidak ada yang menghijabnya; tetap kena R02-9. Pembahasan: pakai kalimat di T134.

### 15-2 "Anak li'an dan anak zina": kalimat yang salah/kurang tepat
Dicek ke KB 13.6 dan Raudhah 6/43–44 (shamela:499/2332–2333, terverifikasi):
«فلا عصبة للمنفي إلا من صلبه، أو بالولاء ... وعصبة الأم لا يكونون عصبة له» dan «ولد الزنا كالمنفي باللعان إلا في ثلاثة أشياء».

| # | Lokasi | Sekarang | Masalah | Perbaikan |
|---|---|---|---|---|
| 1 | judul bagian #3, peta, K-15.2-2 | "Ashabah ibu **tidak otomatis** menjadi ashabah anak" | Raudhah: ashabah ibu **tidak** menjadi ashabahnya sama sekali; "otomatis" memberi kesan kadang bisa | "Ashabah ibu bukan ashabah anak ini" / K-15.2-2 tanya: "Apakah ashabah ibu menjadi ashabah anak li'an menurut Syafi'i?" |
| 2 | K-15.2-4 opsi benar dan isi #3 | "Paman dari ibu bukan pengambil sisa sebagai ashabah" | benar, tapi rujukan soal salah | `rujukan: R13-12` → `rujukan: R13-11` (kalimat «وعصبة الأم لا يكونون عصبة له» ada di R13-11) |
| 3 | K-15.2-1 umpan opsi 3 | "Lihat [[#3]]" | jalur ibu dijelaskan di #2 | "Lihat [[#2]]" |
| 4 | K-15.2-2 umpan opsi 2 | "Lihat [[#2]]" | posisi ashabah ibu ada di #3 | "Lihat [[#3]]" |
| 5 | bagian #2 setelah tabel | (tidak ada) | anak zina disamakan begitu saja; Raudhah menyebut pengecualian yang relevan bagi awam | Tambah: "Anak zina diperlakukan seperti anak li'an, dengan satu beda penting: nasabnya tidak bisa disambungkan ke laki-laki itu walaupun ia mengakuinya, sedangkan anak li'an tersambung lagi bila ayahnya menarik li'annya." (R13-11, R13-12; Raudhah 6/44 «ولد الزنا لا يلحق بالاستلحاق»; 6/44 far': «إذا نفاه ثم استلحقه لحقه») |
| 6 | bagian #2, kalimat "Saudara dari ibu menjadi saudara seibu baginya" | benar | untuk kembar dari li'an [SYF] al-ashah: hanya sebagai saudara seibu; kembar dari zina: pasti seibu | Boleh tambah: "Termasuk saudara kembarnya: mereka saling mewarisi sebagai saudara seibu." (Raudhah 6/43 «الأصح: لا يتوارثان إلا بقرابة الأم»; 6/44 «قطعا» untuk zina) |
| 7 | awal pelajaran (BLJ-044) | (tidak ada) | label "anak zina" 9× tanpa catatan | Tambah di "Gambaran masalah": "Anak li'an dan anak zina adalah istilah fikih untuk mengatur nasab dan waris, bukan penilaian terhadap anak. Anak tidak menanggung kesalahan orang tuanya." |

Padanan hukum positif ("anak di luar perkawinan") **tidak** ditambahkan di pelajaran fikih: KHI = panel terpisah (CLAUDE.md), dan `docs/kb-khi/` tidak dicek dalam riset ini.

**File:** `konten/materi/modul-02/2-2-penghalang-waris.md`, `konten/materi/modul-15/15-2-lian-dan-zina.md`, entri `soal_kuis` K-03 (portal admin → snapshot).
**Status: siap dikerjakan.** (Ingat: materi ditulis GPT; perbaikan per kalimat ini cukup kecil untuk diedit langsung.)

---

## T126a: madzhab tiap tanya jawab (34 entri) dan FAQ madzhab (BRD-006)

- **FAQ `madzhab-apa-yang-dipakai`: sudah beres.** Snapshot sekarang: "Hasil bawaan memakai madzhab Syafi'i; Hanbali, Hanafi, dan Maliki bisa dipilih di layar Hasil dan dibandingkan di Banding madzhab. KHI tampil sebagai informasi pembanding (hukum positif), bukan hasil hitung." Tidak perlu diubah.
- **34 entri tanya jawab:** isinya hanya ada di database (`jenis tanya_jawab`); tidak ada di repo, snapshot, maupun migrasi. Membaca Supabase produksi dilarang di fase ini, jadi madzhab per entri **tidak bisa ditentukan** sekarang.
- Aturan penentuan saat entri bisa dibaca (dipakai agen berikutnya):
  1. Cocokkan tiap jawaban ke titik khilaf di KB 18 (mis. radd ke pasangan, kakek + saudara, mushtarakah, dzawil arham, pembunuhan khatha'). Jawaban yang mengikuti kolom [SYF] → "Syafi'i"; mengikuti kolom lain → madzhab itu.
  2. Jawaban yang tidak menyentuh titik khilaf apa pun (semua madzhab sama) → label "Disepakati empat madzhab" (definisi jumhur/ijma' sesuai memori: jangan tulis "jumhur" bila 2–2).
  3. Sumber lembaga (Lajnah Daimah, Dar al-Ifta', MUI, dll.) bukan bukti madzhab; yang menentukan isi jawabannya.
  4. Tidak cocok dengan KB atau tidak bisa dipastikan → label "Madzhab: belum dipastikan" dan masuk daftar tinjau tim.
- Kalimat label di kartu/artikel: "Madzhab: Syafi'i" · "Madzhab: Hanbali" · "Disepakati empat madzhab" · "Madzhab: belum dipastikan". Tambahan di artikel bila madzhab ≠ Syafi'i: "Jawaban ini mengikuti madzhab Hanbali; hasil bawaan aplikasi memakai madzhab Syafi'i, jadi angkanya bisa berbeda."

**File:** `packages/content/src/tanyaJawab.ts` (field `madzhab`), `packages/content/src/skema.ts`, `apps/web/src/layar/belajar/TanyaJawab.tsx`, form admin `apps/admin/src/editor/formulir.ts`.
**Status: blocked (sebagian):** penentuan madzhab 34 entri butuh membaca isi entri dari database (produksi dilarang di fase ini; minta ekspor/salinan lokal). Kode field + label + kalimat di atas siap dikerjakan.

---

## T197a: kotak "Kok kakek dari ibu ... tidak ada?" (LAB-066)

KB 14 ([SYF], al-ashah, Raudhah 6/6 dan 6/45): dzawil arham **mewarisi** ketika baitul mal tidak teratur (default sistem), dengan syarat tidak ada ashabah dan tidak ada ashabul furudh penerima radd (selain pasangan); metode [SYF] = Ahl at-Tanzil. Engine sudah menghitung dzawil arham (bab 14, pelajaran 12-1 memakai angka engine). Jadi kalimat "perhitungannya belum didukung aplikasi" **salah**.

**Kalimat baru** `ahli_waris.mereka_baru_mewarisi_kalau_tidak_ada`:
- id: "Mereka termasuk dzawil arham. Mereka baru mewarisi kalau tidak ada ashabah dan tidak ada ashabul furudh selain suami atau istri. Kalau ada di keluargamu, tambahkan lewat "Tambah mertua, menantu, ipar, dll."."
- ar: "هم من ذوي الأرحام، لا يرثون إلا عند عدم العصبة وعدم أصحاب الفروض غير الزوجين. إن وُجدوا في أسرتك فأضفهم من «إضافة الأصهار والأقارب الآخرين»."

Rujukan: R14 (KB 14 khilaf asal [SYF] + al-ashah). Tautan menuju menu tersebut (keputusan UI LAB-066). LAB-068 sudah diputuskan (label jalan).
**File:** entri diksi (`pnpm diksi:tambah`/portal), komponen kotak di jalan Belajar "Kerabat lain".
**Status: siap dikerjakan.**

---

## T082b: khuntsa dan wafat bersamaan lewat wizard (LAB-024)

**Khuntsa** (KB 13c, R13-9 Raudhah 6/40–41):
- Khuntsa hanya mungkin pada anak/cucu, saudara, paman/anak paman, dan wala'; tidak mungkin sebagai ayah/ibu, kakek/nenek, suami/istri (KB 13c.1). Jadi pertanyaan kelamin **disembunyikan** untuk peran berkelamin tetap (juga LAB-088).
- [SYF]: baligh atau belum **tidak mengubah hasil** (khuntsa dan yang lain diberi yang yakin, sisanya ditahan, baik diharapkan jelas maupun tidak). Pertanyaan "Sudah dewasa (baligh)?" hanya berpengaruh di [HNB]. Tanyakan hanya bila pengguna membandingkan dengan Hanbali, atau beri kalimat alasan berikut.
- Pisahkan dua pertanyaan: (1) "Keadaannya sekarang?" (hidup / wafat / belum tahu); (2) "Jenis kelaminnya?" (laki-laki / perempuan / belum jelas, khuntsa).
- Kalimat alasan opsi "belum jelas": "Pilih ini bila kelaminnya belum bisa dipastikan, baik oleh tanda tubuh maupun putusan dokter atau hakim (khuntsa). Bagiannya dihitung dengan perkiraan terkecil, dan sisanya ditahan sampai jelas."
- Kalimat alasan pertanyaan baligh (hanya Hanbali): "Menurut madzhab Hanbali, khuntsa yang sudah baligh dan tetap belum jelas dibagi setengah bagian laki-laki dan setengah bagian perempuan. Menurut madzhab Syafi'i jawaban ini tidak mengubah hasil."
  (Posisi [HNB] = sekunder, Lahim hlm. 155; UI wajib menyebut sumber sesuai CLAUDE.md.)

**Wafat bersamaan** (KB 13d, R13-10 Raudhah 6/32–33):
- Opsi waktu wafat dibuat tiga: "Sebelum", "Sesudah", "Bersamaan atau tidak diketahui urutannya".
- [SYF]: keadaan serentak/tidak diketahui → tidak saling mewarisi; keadaan "diketahui urutannya lalu terlupa" → ditahan sampai ingat atau berdamai.
- Kalimat alasan: "Kalau dua orang wafat dalam satu musibah dan tidak diketahui siapa yang lebih dulu, mereka tidak saling mewarisi. Harta masing-masing dibagi kepada ahli warisnya yang masih hidup." Sub-pilihan bila "pernah tahu urutannya tapi lupa": "Bagian yang dipersengketakan ditahan sampai urutannya diingat atau para ahli waris berdamai."
**File:** `apps/web/src/.../keadaanOrang.ts`, wizard keluarga (`layar/keluarga/BarisOrang.tsx`), diksi baru.
**Status: siap dikerjakan.**

---

## T194a: mafqud, ringkas 8 bagian + sebelum/sesudah (LAB-044, LAB-049)

Aturan (KB 13b, R13-8 Raudhah 6/35 «أخذنا في حق كل واحد من الحاضرين بالأسوأ»): mafqud sebagai ahli waris → 2 taqdir (hidup, mati); yang hadir diberi yang terburuk. Taqdir "mati" butuh tahu siapa yang naik bila ia tidak ada. Maka pertanyaan tambahan hanya perlu untuk kerabat yang **terhijab oleh si mafqud** (KB 06):
- Ayah mafqud → kakek (ayah dari ayah) dan nenek dari ayah. Nenek dari ibu tidak ditanyakan bila ibu hidup (terhijab ibu).
- Ibu mafqud → nenek dari ibu; nenek dari ayah hanya bila ayah juga tidak ada (terhijab ayah).
- Anak mafqud → cucu dari anak laki-laki itu dan yang terhijab olehnya (saudara, dst.) sesuai tabel hajb.
Kakek-nenek yang tidak bisa naik di taqdir mana pun tidak ditanya. Data kurang tetap ditanya (PERLU_INPUT), tidak diisi bawaan.
- Satu kartu "Orang hilang" dengan kalimat: "Karena [nama] belum diketahui hidup atau wafat, aplikasi menghitung dua kemungkinan. Untuk kemungkinan ia sudah wafat, kami perlu tahu apakah orang berikut masih hidup saat [pewaris] wafat."
- LAB-049: "Ubah di pertanyaan lanjutan" jadi tautan (non-fikih).
**File:** wizard keadaan/pertanyaan lanjutan (lokasi bagian mafqud di `apps/web/src/layar/`), diksi.
**Status: siap dikerjakan.**

---

## T034b: pecah narasi tashih / radd / bagian awal (HSL-012)

Prinsip: satu tahap = satu istilah baru, urutan mengikuti KB 09.1, 09.4, 10.3. Istilah tidak diterjemahkan; arti awam hanya di kemunculan pertama.

**Bagian awal (ashl, R09-1):**
1. "Bagian tiap orang: [rincian fardh]." (istilah: fardh)
2. "Supaya semua bagian bisa ditulis dengan angka bulat, kita cari penyebut bersama: ashlul mas'alah = [n]." (istilah: ashlul mas'alah)
3. "Dari [n] kotak: [siapa] [k] kotak, ..." (tanpa istilah baru)

**Radd tanpa pasangan (R09-7, kondisi A):**
1. "Jumlah kotak [j] lebih kecil dari [n]; masih sisa [s]." (tanpa istilah)
2. "Tidak ada ashabah yang mengambil sisa, maka sisa dikembalikan kepada penerima bagian sesuai kadarnya. Ini disebut radd." (istilah: radd) + untuk [SYF] alasan R09-8 apa adanya.
3. "Penyebutnya diganti menjadi jumlah kotak mereka: [j]." (tanpa istilah)

**Radd dengan pasangan (R09-7, kondisi B):** pecah jadi 4 tahap:
1. sisa + radd (seperti di atas);
2. "Suami/istri tidak menerima radd. Bagiannya dihitung dulu tersendiri: [makhraj], [pasangan] mendapat [k], sisa [s]." (istilah: mas'alah zawjiyyah, boleh disebut di sini saja);
3. "Sisa itu dibagi di antara [penerima] menurut perbandingan [a : b]." (istilah: mas'alah raddiyyah);
4. "[s] dan [ashl radd] [habis dibagi / tidak]; penyebut akhir [N]." (tanpa istilah baru; nisab arba' tidak dinamai di sini).

**Tashih (R10-2, R10-3):**
1. "[kelompok] mendapat [k] kotak untuk [r] orang; tidak bisa dibagi rata." (istilah: inkisar)
2. "Kita cari pengali terkecil supaya bisa rata: [r] ÷ FPB([k],[r]) = [m]." (istilah: juz'us sahm, sebut di sini)
3. (2–4 kelompok) "Pengali tiap kelompok digabung: [m1], [m2] → [m]." (tanpa istilah baru)
4. "Penyebut akhir = [ashl] × [m] = [t]. Langkah ini disebut tashih." (istilah: tashih)
5. "Bagian tiap orang = kotak kelompok × [m] ÷ jumlah orang." (tanpa istilah)

Siapa menulis kalimat: kalimat di atas adalah draf dari KB (tidak menambah hukum baru). Masuk lewat `pnpm diksi:tambah`, snapshot emas diperbarui.
**File:** `packages/explain/src/skrip.ts` (bab ashl, cek/radd, tashih), diksi `narasi.*`, `packages/explain/src/__tests__/__snapshots__/emas.json`.
**Status: siap dikerjakan** (tidak ada keputusan fikih tersisa; pekerjaan > 1 jam, sebaiknya agen tersendiri).

---

## T101c: tabel angka contoh munasakhat, taqdir, gharqa, contoh dipakai ulang

Bentuk tabel yang setia KB:
- **Munasakhat (11-x)** — KB 12.3 metode jami'ah. Keadaan 1 (12.2: ikhtishar, "anggap mayit kedua tidak pernah ada") → **tabel faraidh biasa** atas ahli waris akhir. Keadaan 2–3 → tabel "Penerima · dari mayit 1 · dari mayit 2 · jumlah di jami'ah · nominal". Satu baris per penerima akhir; kolom jami'ah = penyebut bersama.
- **Taqdir (13-x haml, 14-1..14-4 mafqud/khuntsa, 14-7 gabungan)** — KB 13.0: "Penerima · bagian yang pasti (aqall) · ditahan (mauquf)", ditambah tabel kecil "Jika terbukti ... → bagian ditahan untuk ...". Untuk haml [SYF]: ashabah yang berbagi dengan janin = 0 pasti (CLAUDE.md, blocked haml).
- **Gharqa (14-5 [SYF])** — KB 13d.2: tidak saling mewarisi → **dua tabel faraidh biasa terpisah**, satu per mayit, tanpa rekan musibah. Keadaan 3 (lupa urutan) → tabel taqdir dua skenario + mauquf. **14-6 [HNB]** — tilad: satu tabel per mayit dengan baris rekan musibah dari tilad saja, ditandai sumber sekunder (Lahim).
- **Contoh dipakai ulang (12-1..12-4, 13-x):** tidak perlu berkas kasus baru; cukup baris pengantar "Contoh ini sama dengan pelajaran [x]; kali ini perhatikan [kolom/langkah yang dibahas]." Berkas di `konten/materi/kasus/` sudah ada untuk 11-1..11-5, 12, 13 (haml syf/hnb), 14 (khuntsa, mafqud, gharqa syf/hanbali).
**File:** komponen tabel contoh pelajaran (`apps/web/src/layar/belajar/`), `konten/materi/modul-11..14/*.md` (baris pengantar), berkas `konten/materi/kasus/*.waris.json` yang sudah ada.
**Status: siap dikerjakan.**

---

## Ringkasan status
| Tugas | Status |
|---|---|
| T134 | siap (isi KB R02-8 + K-03 dari Baihaqi 12/455 & Raudhah 6/31) |
| T213 | siap (2-2 benar fikihnya, tambah catatan; 15-2 tujuh perbaikan) |
| T126a | blocked sebagian: isi 34 entri hanya di DB produksi; FAQ sudah beres |
| T197a | siap (dzawil arham didukung, kalimat baru) |
| T082b | siap |
| T194a | siap |
| T034b | siap (pekerjaan besar) |
| T101c | siap |
