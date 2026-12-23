# Isian Keluarga per Almarhum: Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengganti langkah Keluarga (kasus nyata) dengan satu kartu per almarhum yang tidak pernah buntu, dan membetulkan angka waris yang salah (B1–B5).

**Architecture:** Fakta tentang dua orang (penyebab wafat, wafat bersamaan) disimpan per almarhum di `Kasus` versi 5 dan diteruskan ke engine lewat satu pintu, `keInputEngine`. Modul murni `apps/web/src/isian/` mengubah `Kasus` menjadi daftar pertanyaan; layar, penagih, bilah kemajuan, dan pohon membaca daftar yang sama. Logikanya sudah ada di sumber mockup, jadi pekerjaannya memindahkan, memecah, dan menguji, bukan menulis dari nol.

**Tech Stack:** TypeScript, pnpm workspace, React 18.3, Vite 5, Vitest 2 + jsdom. Tidak ada dependensi baru.

**Spec:** `docs/superpowers/specs/2026-12-24-isian-keluarga-per-almarhum-design.md`. Kode asal: `docs/design/mockup-isian-sumber/*.txt` (ditulis `mockup:nama-berkas` di bawah). Temuan A/B/C: `docs/qa/audit-isian-dan-sinema-2026-12-23.md`.

## Global Constraints

- Cabang `isian-keluarga`, dibuat dari `qa-v2-perbaikan`, di worktree sendiri. Jangan menyentuh worktree lain. **Belum digabung sebelum Tugas 14 selesai**: di antaranya format kasus belum final.
- Aturan fikih hanya dari `docs/kb/`; tiap cabang fikih diberi rujukan `// [Rxx-y]`. Tidak ada di KB: berhenti dan tanyakan ke pemilik.
- `packages/engine` tetap fungsi murni dan eksak (`bigint`/`Pecahan`, tanpa `number` di jalur hitung).
- Semua kalimat layar lewat diksi: `pnpm diksi:tambah <file.json>`, awalan kunci `hitung.isian.`. Kalimatnya persis seperti di mockup; yang tidak ada di mockup ikut tabel audit bagian 8.
- Istilah fikih baku tidak diterjemahkan. "Wafat", bukan "meninggal". Bukan "leluhur". Bukan "Mengerti".
- Ikon SVG (`Ikon`), bukan emoji. Aksi sekunder berupa teks/tautan, bukan tombol berbingkai. Tombol tidak pernah dinonaktifkan.
- Jalur latihan (`LatihanAhliWaris`) dan hasil hitung soal tidak berubah.
- Target: satu jawaban < 0,15 detik sampai 30 orang, < 0,5 detik sampai 90 orang.
- Jangan membaca atau mengubah `.env*`. Commit hanya berkas sendiri, tiap tugas selesai.
- Nama kode bahasa Indonesia; tidak ada impor melingkar; modul `isian/` tidak mengimpor React.

Perintah uji: `pnpm --filter @waris/engine test <pola>`, `pnpm --filter @waris/latihan test <pola>`, `pnpm --filter @waris/web test <pola>`, dan `pnpm typecheck`. Hasil yang diharapkan sesudah tiap tugas: uji paket yang disentuh dan `pnpm typecheck` lulus.

## Review Focus

1. **Kasus lama dibuka langsung di Hasil.** Angkanya tampil seperti biasa, tanpa dipaksa mengisi ulang; bila berubah karena B1, ada keterangannya. → Tugas 3, 5, 14
2. **Menekan "Batal" di dialog "yang ikut terhapus".** Isian kembali persis seperti sebelumnya, tidak setengah terhapus. → Tugas 12
3. **Halaman ditutup atau dimuat ulang di tengah isian.** "Tidak", "Ya" yang masih kosong, dan orang yang belum lengkap kembali sama. → Tugas 12
4. **Keluarga lebih dari 100 orang.** Sekarang bisa disimpan tetapi ditolak saat dibuka lagi (`MAKS_ORANG = 100`). Harus bisa dibuka, dan batas barunya punya alasan tertulis saat menambah. → Tugas 3, 8
5. **Orang yang sudah punya kartu sendiri diganti menjadi "Masih hidup".** Keluarga yang hanya tercatat lewat kartunya dilaporkan dulu, lalu hilang; tidak ada yang tertinggal diam-diam ikut dihitung. → Tugas 8

## Keputusan rencana yang menambah atau mengubah rancangan

| Hal | Keputusan | Alasan |
|---|---|---|
| Letak `penyebabWafat` di engine | Di `InputEngine`, bukan `InputMunasakhat`; tanda `membunuhPewaris` pada orang dihapus | Munasakhat, gharqa, dan taqdir otomatis ikut; tidak ada dua sumber fakta |
| Wafat bersamaan almarhum pertama, **lalu** orang lain wafat (MG5) | Engine ditambah `wafatSesudahnya` | Belum ada di engine, padahal angkanya sudah ada di KB 16 |
| Hal yang sama dengan [HNB] tilad–tharif, atau dengan janin/hilang/khuntsa | `TIDAK_DIDUKUNG` dengan alasan tertulis | Yang kedua ditetapkan MG7; yang pertama belum punya kasus uji di KB |
| Kelompok yang memuat almarhum pertama | Tetap di `gharqa` (punya harta per orang); `urutanWafat` untuk kelompok sesudahnya | Harta tiap anggota memang dibagi sendiri [R13-10] |
| Jawaban `!siapa` di mockup | Dihapus | Orangnya sudah terbaca dari `penyebabWafat` dan `agama` |

Di luar lingkup: harta, hutang, dan wasiat almarhum kedua (cabang `claude/munasakhat-harta-per-almarhum`, [R12-7]). Jangan memakai nama `tirkahAlmarhum`; nama itu dipakai rancangan cabang tersebut. Kotak pesan kosong yang menutup menu bawah dan judul mode Teks di HP (D6) juga bukan bagian rencana ini.

## Peta berkas

| Berkas | Tugasnya |
|---|---|
| `packages/engine/src/{types,munasakhat,gharqa,taqdir,dzawilArham,pipeline}.ts`, `stages/{mawani,perantara}.ts` | Penyebab wafat per almarhum; kelompok di semua orkestrator |
| `packages/latihan/src/{kasus,jalankan,grafAhliWaris}.ts` | Kasus versi 5, pintu ke engine, simpanan peran |
| `apps/web/src/isian/kerabat.ts` | Mencari dan membuang orang di graf (pasangan, anak, kunci kerabat) |
| `apps/web/src/isian/sebutan.ts` | Nama, sebutan, dan `Teks` |
| `apps/web/src/isian/siapaDitanya.ts` | Uji ke engine: siapa yang perlu ditanya di tiap kartu |
| `apps/web/src/isian/waktuWafat.ts` | Waktu wafat: pilihan, alasan tidak bisa, urutan dan kelompok |
| `apps/web/src/isian/pertanyaan.ts` | `Kasus` → kartu dan pertanyaan (satu-satunya sumber) |
| `apps/web/src/isian/perubahan.ts` | Jawaban → `Kasus` baru; `rapikanOrang`, `alasanPenuh` |
| `apps/web/src/isian/pembagian.ts`, `penjelasan.ts` | Bagian tiap orang per harta; isi tooltip |
| `apps/web/src/isian/pohon/{tata,ringkas}.ts` | Posisi kotak dan garis; pelipatan |
| `apps/web/src/layar/keluarga/{LangkahKeluarga,KartuAlmarhum,PertanyaanTerbuka,BarisJawaban,KemajuanIsian}.tsx` | Layar isian |
| `apps/web/src/layar/keluarga/{PohonKeluarga,PohonIsian}.tsx` | Gambar pohon (umum), lalu pohon untuk isian |

`kerabat`, `siapaDitanya`, `waktuWafat`, dan `penjelasan` adalah pecahan tambahan dari susunan di spec bagian 10, supaya tidak ada impor melingkar.

---

# Tahap 1. Data dan engine

### Task 1: Penyebab wafat per almarhum (B1)

**Files:**
- Modify: `packages/engine/src/types.ts` (hapus `Orang.membunuhPewaris`), `stages/mawani.ts`, `stages/perantara.ts:61-77`, `dzawilArham.ts:138,241`, `pipeline.ts:117-122`
- Modify (fixture yang memakai tanda lama): `__tests__/fixtures/bab16.ts`, `__tests__/madzhab.test.ts`, `khi/__tests__/pilihCatatanKhi.test.ts`, `stages/__tests__/{tahap1,tanzil}.test.ts`
- Test: `packages/engine/src/__tests__/penyebabWafat.test.ts`

**Interfaces:**
- Produces: `type PenyebabWafat = Record<IdOrang, IdOrang[]>` (almarhum → yang menyebabkan wafatnya); `InputEngine.penyebabWafat?: PenyebabWafat`; `adalahPenyebabWafat(penyebabWafat: PenyebabWafat | undefined, mayit: IdOrang, id: IdOrang): boolean`; `maniDari(orang: Orang, menyebabkanWafat: boolean)`; `terapkanMawani(graf, daftarPeran, ruleset?, penyebabWafat?)`.

- [ ] **Step 1: Tulis uji yang gagal**

```ts
// A wafat: anak lk ALI, BADU, DEDI. BADU menyebabkan wafatnya A. Lalu ALI wafat; ahli warisnya BADU dan DEDI.
const anak = (id: string) => p(id, 'L', { idAyah: 'A' });
const graf = { idPewaris: 'A', orang: { A: p('A', 'L', { statusHidup: 'wafat' }), ALI: anak('ALI'), BADU: anak('BADU'), DEDI: anak('DEDI') }, pernikahan: [] };
const dasar = { ...input(graf), penyebabWafat: { A: ['BADU'] } };

test('B1: terhalang hanya dari yang dibunuhnya [R02-8]', () => {
  const hasil = hitungMunasakhat({ dasar, urutanWafat: ['ALI'] });
  expect(hasil).toMatchObject({ status: 'OK', jamiah: 4n, saham: { BADU: 1n, DEDI: 3n } });
});
test('menyebabkan wafat ALI saja: tetap mewarisi A', () => {
  const hasil = hitungMunasakhat({ dasar: { ...dasar, penyebabWafat: { ALI: ['BADU'] } }, urutanWafat: ['ALI'] });
  expect(hasil).toMatchObject({ jamiah: 3n, saham: { BADU: 1n, DEDI: 2n } });
});
test('gharqa A dan ALI: BADU terhalang dari harta A, tidak dari harta ALI', () => {
  const orang = { ...graf.orang, ALI: { ...graf.orang.ALI, statusHidup: 'wafat' as const } };
  const hasil = hitungGharqa({ dasar: { ...dasar, graf: { ...graf, orang } }, anggota: ['A', 'ALI'], keadaan: 'serentak' });
  expect(hasil).toMatchObject({ status: 'OK', harta: [{ mayit: 'A', saham: { DEDI: 1n } }, { mayit: 'ALI', saham: { BADU: 1n, DEDI: 1n } }] });
});
test('taqdir dengan munasakhat memakai aturan yang sama', () => {
  const orang = { ...graf.orang, CICI: p('CICI', 'P', { idAyah: 'A', statusHidup: 'mafqud' }) };
  const hasil = hitungTaqdir({ ...dasar, graf: { ...graf, orang } }, { urutanWafat: ['ALI'] });
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  expect(hasil.diberikan.BADU).toBeGreaterThan(0n);
});
```

- [ ] **Step 2:** `pnpm --filter @waris/engine test penyebabWafat` → FAIL (BADU tidak mendapat bagian dari ALI).
- [ ] **Step 3: Implementasi.** `adalahPenyebabWafat` di `stages/mawani.ts`; pemanggilnya memberi `graf.idPewaris` sebagai `mayit`, jadi rantai, gharqa, dan taqdir ikut benar tanpa kode tambahan. `hitungPosisi` membuang `penyebabWafat` dari masukannya (posisi, bukan orangnya) menggantikan `membunuhPewaris: false`.
- [ ] **Step 4:** `pnpm --filter @waris/engine test` → PASS; semua angka bab 16 tetap.
- [ ] **Step 5: Commit** `feat(engine): penyebab wafat dicatat per almarhum [R02-8]`

`pnpm typecheck` baru bersih sesudah Tugas 3, karena `packages/latihan` dan `apps/web` masih memakai tanda lama.

### Task 2: Wafat bersamaan di semua susunan (A5, MG5)

**Files:**
- Modify: `packages/engine/src/types.ts` (`InputGharqa`), `gharqa.ts`, `taqdir.ts:30-60`
- Test: `packages/engine/src/__tests__/gharqa.test.ts`, `taqdir.test.ts`

**Interfaces:**
- Produces: `InputGharqa.wafatSesudahnya?: KejadianWafat[]`; `OpsiTaqdir.urutanWafat?: KejadianWafat[]`; `orangDalamKejadian(kejadian: KejadianWafat[]): IdOrang[]` diekspor dari `langkahGharqa.ts` dan indeks paket.

- [ ] **Step 1: Tulis uji yang gagal** (`grafBC` = `grafAnakBersaudara` dengan B dan C berstatus `wafat`)

```ts
const gharqaBC = (tambahan: Partial<InputGharqa> = {}) =>
  hitungGharqa({ dasar: input(grafBC), anggota: ['B', 'C'], keadaan: 'serentak', ...tambahan });

test('MG5: B dan C wafat bersamaan, lalu DC wafat [R12-6]', () => {
  expect(gharqaBC({ wafatSesudahnya: ['DC'] })).toMatchObject({ status: 'OK', harta: [
    { mayit: 'B', jamiah: 8n, saham: { WB: 1n, SB: 7n } }, { mayit: 'C', jamiah: 24n, saham: { WC: 7n, SB: 17n } }] });
});
test('daftar kosong sama dengan tanpa daftar', () => expect(gharqaBC({ wafatSesudahnya: [] })).toEqual(gharqaBC()));
test('MG7: dengan janin → TIDAK_DIDUKUNG', () => {
  const JN = p('JN', 'L', { statusHidup: 'dalamKandungan', idAyah: 'B', idIbu: 'WB' });
  const graf = { ...grafBC, orang: { ...grafBC.orang, JN } };
  expect(gharqaBC({ dasar: input(graf), wafatSesudahnya: ['DC'] }).status).toBe('TIDAK_DIDUKUNG');
});
test('[HNB] tilad dengan wafat sesudahnya → TIDAK_DIDUKUNG', () =>
  expect(gharqaBC({ dasar: { ...input(grafBC), ruleset: 'hanbali' }, keadaan: 'tidakDiketahui', wafatSesudahnya: ['DC'] }).status).toBe('TIDAK_DIDUKUNG'));

// taqdir.test.ts: MG1 dengan satu anak lk A yang hilang.
test('taqdir menerima kelompok wafat bersamaan di rantai', () => {
  const HILANG = p('HILANG', 'L', { idAyah: 'A', idIbu: 'MA', statusHidup: 'mafqud' });
  const graf = { ...grafAnakBersaudara, orang: { ...grafAnakBersaudara.orang, HILANG } };
  const hasil = hitungTaqdir(input(graf), { urutanWafat: [{ anggota: ['B', 'C'], keadaan: 'serentak' }] });
  if (hasil.status !== 'OK') throw new Error(hasil.status);
  expect(hasil.daftarDunia).toHaveLength(2);
  expect(hasil.mauquf).toBeGreaterThan(0n);
});
```

- [ ] **Step 2:** `pnpm --filter @waris/engine test gharqa taqdir` → FAIL.
- [ ] **Step 3: Implementasi.** Metode `terpisah` dengan `wafatSesudahnya`: harta tiap anggota = `hitungMunasakhat({ dasar: inputSebagaiPewaris(input, mayit), urutanWafat: wafatSesudahnya })`, tanpa `hasilBiasa`. Metode `skenario`: `wafatSesudahnya` ditempel di belakang tiap permutasi. `taqdir` memakai `orangDalamKejadian` saat mengumpulkan mayit. "Terlupakan" di tengah rantai (MG2) tetap `TIDAK_DIDUKUNG`.
- [ ] **Step 4:** `pnpm --filter @waris/engine test` → PASS.
- [ ] **Step 5: Commit** `feat(engine): wafat bersamaan lalu ada yang wafat sesudahnya [R12-6]`

### Task 3: Kasus versi 5

**Files:**
- Modify: `packages/latihan/src/{kasus,jalankan}.ts`, `packages/latihan/src/bank/bangunKasus.ts`, `packages/latihan/src/tabel/susunMunasakhat.ts`
- Modify: semua pemakai yang ditunjuk `pnpm typecheck` (di web: `keadaanOrang`, `halLain`, `layar/LangkahKondisi`, `layar/keluarga/BagianHalLain`, `layar/wizard/RingkasanSamping`, dan pembaca `urutanWafat`)
- Modify: `apps/web/src/snapshot.json`, kunci `hitung.versi_file_tidak_dikenal`
- Test: `packages/latihan/src/__tests__/kasusV5.test.ts`, `apps/web/src/__tests__/kasus.test.ts`

**Interfaces:**
- Consumes: `PenyebabWafat`, `KejadianWafat`, `orangDalamKejadian`, `InputGharqa.wafatSesudahnya`.
- Produces di `Kasus`: `versi: 5`; `urutanWafat: KejadianWafat[]`; `penyebabWafat?: PenyebabWafat`; `jawaban?: Record<string, string>` (id pertanyaan → nilai); `penyebabDipindah?: true`.
- Produces: `aturPenyebabWafat(kasus: Kasus, mayit: IdOrang, penyebab: IdOrang[]): Kasus`; `MAKS_ORANG = 200` diekspor; `daftarAlmarhum(kasus): IdOrang[]` di web = almarhum pertama + `orangDalamKejadian(urutanWafat)`.

- [ ] **Step 1: Tulis uji yang gagal**

```ts
// kasusLama(ubah) = JSON versi 4: pewaris PW (L), anak lk ALI, BADU, DEDI, urutanWafat ['ALI'], BADU membunuhPewaris: true.
test('v4 → v5: penyebab wafat pindah ke almarhum pertama', () => {
  const kasus = baca(kasusLama());
  expect(kasus).toMatchObject({ versi: 5, penyebabWafat: { PW: ['BADU'] }, penyebabDipindah: true });
  expect(kasus.graf.orang.BADU).not.toHaveProperty('membunuhPewaris');
});
test('B1 lewat jalankan(): Badu 1/4, Dedi 3/4', () => {
  expect(jalankan(baca(kasusLama()))).toMatchObject({ jenis: 'munasakhat', hasil: { jamiah: 4n, saham: { BADU: 1n, DEDI: 3n } } });
});
test('penyebabDipindah hanya bila angkanya bisa berubah', () =>
  expect(baca(kasusLama({ urutanWafat: [] })).penyebabDipindah).toBeUndefined());
test.each([1, 2, 3, 4])('contoh versi %i dibuka, disimpan, dibuka lagi: sama', versi => {
  const pertama = baca(CONTOH_LAMA[versi]!);
  expect(baca(keJson(pertama))).toEqual(pertama);
});
test('kelompok di urutan wafat bertahan dan dihitung', () => {
  const kasus = kasusMG1();   // graf MG1 KB 16, urutanWafat [{ anggota: ['B','C'], keadaan: 'serentak' }]
  expect(baca(keJson(kasus)).urutanWafat).toEqual(kasus.urutanWafat);
  expect(jalankan(kasus)).toMatchObject({ jenis: 'munasakhat', hasil: { jamiah: 16n, saham: { WB: 1n, SB: 10n, WC: 1n, DC: 4n } } });
});
test('kelompok yang tinggal satu orang menjadi orang biasa', () =>
  expect(rapikanKeadaan(tanpaC(kasusMG1())).urutanWafat).toEqual(['B']));
// kasusMG5: keluarga MG1 dengan B sebagai pewaris, gharqa ['B','C'] serentak, urutanWafat ['DC'].
test('gharqa almarhum pertama + wafat sesudahnya dihitung sebagai gharqa', () =>
  expect(jalankan(kasusMG5())).toMatchObject({ jenis: 'gharqa', hasil: { status: 'OK' } }));
test('143 orang bisa dibuka lagi; 201 ditolak', () => {
  expect(bacaBerkasKasus(keJson(keluargaDengan(143))).berhasil).toBe(true);
  expect(bacaBerkasKasus(keJson(keluargaDengan(201))).berhasil).toBe(false);
});
test('jawaban rusak ditolak', () =>
  expect(bacaBerkasKasus(JSON.stringify({ ...mentahV5(), jawaban: { 'anak:PW': 3 } })).berhasil).toBe(false));
```

- [ ] **Step 2:** `pnpm --filter @waris/latihan test kasusV5` → FAIL.
- [ ] **Step 3: Implementasi.**
  - `bacaKasus` menerima versi 1–5. Tanda lama → `penyebabWafat[idPewaris]`; `penyebabDipindah` hanya bila `urutanWafat` tidak kosong.
  - Validasi `jawaban`: nilai string paling panjang 200 huruf, paling banyak `MAKS_ORANG * 10` kunci.
  - `rapikanKeadaan` membuang `penyebabWafat` dan `jawaban` yang menyebut orang yang sudah tidak ada, dan kelompok < 2 orang.
  - `keInputEngine` meneruskan `penyebabWafat`. `jalankan` meneruskan `wafatSesudahnya: kasus.urutanWafat` saat ada `gharqa`.
  - `kelompokDijawab`, `hamilDijawab`, `urutanDijawab`, dan `belumPasti` **tetap ada** sampai Tugas 14, karena layar lama masih memakainya. `alasanTidakDidukung` juga tetap, jadi layar lama tidak pernah membuat kelompok.
  - Pesan versi: "Berkas ini dibuat dengan versi aplikasi yang lebih baru. Muat ulang halaman ini, lalu buka lagi berkasnya."
- [ ] **Step 4:** `pnpm test && pnpm typecheck` → PASS. Uji lama hanya berubah pada `versi: 4` → `5` dan cara menandai penyebab wafat, bukan pada angka.
- [ ] **Step 5: Commit** `feat(latihan): kasus versi 5, penyebab wafat dan wafat bersamaan per almarhum`

### Task 4: Simpanan peran dan orang tua yang tidak ditebak (B3)

**Files:**
- Modify: `packages/latihan/src/grafAhliWaris.ts:100-175` (bagian `packages/latihan` di `mockup:aplikasi.patch.txt`)
- Test (baru): `packages/latihan/src/__tests__/grafAhliWaris.test.ts`

**Interfaces:**
- Produces: `tambahAhliWaris(graf, milik, kunci, opsi?: { tebakOrangTua?: boolean })`, bawaan `true` (perilaku latihan sekarang).

- [ ] **Step 1: Tulis uji yang gagal**

```ts
test('tebakOrangTua: false → ibu anak tidak diisi walau istrinya satu', () => {
  const graf = tambahAhliWaris(grafDenganIstri('SITI'), 'PW', 'ANAK_LK', { tebakOrangTua: false });
  expect(anakTerakhir(graf)).toMatchObject({ idAyah: 'PW' });
  expect(anakTerakhir(graf).idIbu).toBeUndefined();
});
test('bawaan tetap menebak (latihan)', () =>
  expect(anakTerakhir(tambahAhliWaris(grafDenganIstri('SITI'), 'PW', 'ANAK_LK')).idIbu).toBe('SITI'));
```

- [ ] **Step 2:** jalankan → FAIL. **Step 3:** terapkan opsi dan simpanan `WeakMap` per graf dari patch. **Step 4:** `pnpm --filter @waris/latihan test` → PASS.
- [ ] **Step 5: Commit** `perf(latihan): peran per graf disimpan; orang tua anak bisa tidak ditebak`

### Task 5: Layar Hasil untuk data baru

**Files:**
- Modify: `apps/web/src/layar/Hasil.tsx`, `apps/web/src/hasil/{ringkasan,ketukan,penerimaMunasakhat}.ts` bila perlu
- Test: `apps/web/src/__tests__/hasilWafatBersamaan.test.tsx`

**Interfaces:** Consumes: `kasusMG1()`, `kasusMG5()`, `kasusLama()` dari Tugas 3 (pindahkan ke `apps/web/src/__tests__/fixtures/`).

- [ ] **Step 1: Tulis uji yang gagal**: render `Hasil` lalu periksa:
  - MG1: nama WB, SB, WC, DC tampil dengan 1/16, 10/16 (atau 5/8 sesuai pilihan bentuk), 1/16, 4/16 (1/4);
  - MG5: dua harta tampil; harta C menyebut WC 7/24 dan SB 17/24;
  - `kasusLama()`: ada teks "Hasil ini diperbarui. Sebelumnya BADU dianggap terhalang dari semua almarhum.";
  - kasus tanpa `penyebabDipindah`: teks itu tidak ada;
  - `TIDAK_DIDUKUNG` (MG2) menampilkan alasannya, bukan layar kosong.
- [ ] **Step 2:** FAIL. **Step 3:** implementasi; `{nama}` lebih dari satu digabung "A dan B". **Step 4:** `pnpm --filter @waris/web test hasil` → PASS.
- [ ] **Step 5: Commit** `feat(web): Hasil menampilkan wafat bersamaan di rantai dan keterangan angka yang diperbarui`

---

# Tahap 2. Daftar pertanyaan (tanpa layar)

Dalam tahap ini `Isian { kasus, jawab }` di mockup menjadi `Kasus` saja: `jawab` → `kasus.jawaban`. Semua kalimat dipindahkan ke diksi saat kodenya dipindahkan.
Alat uji bersama: `apps/web/src/isian/__tests__/alat.ts` berisi `tanya(kasus, id)`, `isiOrang(kasus, id, kunci, keadaan): [Kasus, IdOrang]`, dan `acak(benih)` dari `mockup:pertanyaan.test.ts`.

### Task 6: Kerabat dan sebutan

**Files:**
- Create: `apps/web/src/isian/kerabat.ts`, `apps/web/src/isian/sebutan.ts`, `apps/web/src/isian/__tests__/alat.ts`
- Modify: `apps/web/src/keadaanOrang.ts` (`namaSingkat` memakai `sebutan`), `apps/web/src/checklist.ts` (sesuai patch), uji `batchB`, `hasilKasusKhusus`, `pohonKeluargaBesar`
- Test: `apps/web/src/isian/__tests__/sebutan.test.ts`
- Asal: `mockup:pertanyaan.ts` baris 17–53, 86–142, 221–240

**Interfaces:**
- Produces `kerabat.ts`: `sekali(hitung)` (simpanan per objek), `orangDenganKunci(kasus, milik, kunci)`, `pasanganDari(kasus, id)`, `anakDari(kasus, id)`, `pasanganBerlaku(kasus, mayit)`, `sudahWafatSaat(kasus, mayit): Set<IdOrang>`, `orangNyata(kasus): IdOrang[]`, `cabangLengkap(kasus, idTanya, awal): IdOrang[]`, `tanpaOrang(kasus, idTanya, id): Kasus`, `tanpaJanin(kasus): Kasus`.
- Produces `sebutan.ts`: `sebutan(kasus, id): string` (di mockup `nama`), `perluNama(kasus, id): boolean`, `kapital`, `gabung`, `pecahSebutan`, `type Tampilan`, `tampilkan(kasus, id, peran?): Tampilan`, `type Teks = Array<string | { orang: IdOrang }>`, `teksPolos(kasus, teks)`, `tandaiAkhir(kasus, kalimat, calon): Teks`.

- [ ] **Step 1: Tulis uji yang gagal**

```ts
test('dua istri tanpa nama bernomor dan diminta nama; sesudah diberi nama tidak lagi', () => {
  expect([sebutan(duaIstri, s1), sebutan(duaIstri, s2)]).toEqual(['Istri ke-1', 'Istri ke-2']);
  expect(perluNama(duaIstri, s1)).toBe(true);
  expect(perluNama(beriNama(duaIstri, s1, 'Ani'), s1)).toBe(false);
});
test('satu istri: "Istri", tidak diminta nama', () => { expect(sebutan(satuIstri, s)).toBe('Istri'); expect(perluNama(satuIstri, s)).toBe(false); });
test('nama berisi spasi saja dianggap kosong', () => expect(sebutan(beriNama(satuIstri, s, '   '), s)).toBe('Istri'));
test('dua orang bernama sama tetap bisa dibedakan', () =>
  expect(tampilkan(duaAli, a1).asal).not.toBe(tampilkan(duaAli, a2).asal));
test('cucu dari anak perempuan yang ikut wafat: bukan "Kerabat"', () => expect(sebutan(cucuArham, c)).not.toMatch(/^Kerabat/));
test('namaSingkat, sebutan, dan label kotak pohon sama', () => {
  for (const id of [s1, s2]) expect(new Set([sebutan(duaIstri, id), namaSingkat(duaIstri, id), labelKotak(duaIstri, id)]).size).toBe(1);
});
```

- [ ] **Step 2:** FAIL. **Step 3:** pindahkan. **Step 4:** perbarui sembilan uji sebutan lama (hanya sebutan, tidak ada angka); `pnpm --filter @waris/web test` → PASS.
- [ ] **Step 5: Commit** `feat(web): satu sebutan orang untuk kartu, pohon, dan hasil`

### Task 7: Siapa yang ditanya dan daftar pertanyaan

**Files:**
- Create: `apps/web/src/isian/{siapaDitanya,waktuWafat,pertanyaan}.ts`
- Test: `apps/web/src/isian/__tests__/pertanyaan.test.ts`
- Asal: `mockup:pertanyaan.ts` baris 57–85, 184–219, 243–514, 630–657

**Interfaces:**
- Consumes: Tugas 6.
- Produces `siapaDitanya.ts`: `saatWafat(kasus, mayit): Kasus`, `perluDitanya(kasus, mayit, milik, kunci): boolean`, `perluJanin(kasus, milik, idIbu, idAyah?): boolean`.
- Produces `waktuWafat.ts`: `type Waktu = 'sebelum' | 'sesudah' | 'serentak' | 'tidakDiketahui'`, `alasanWaktu(kasus, id, milik, waktu): string | null`, `waktuTerpilih(kasus, id): Waktu | null`, `gabungKejadian(kasus, a, b, keadaan: 'serentak' | 'tidakDiketahui'): Kasus`, `pisahkanKejadian(kasus, pertama, kedua): Kasus`.
- Produces `pertanyaan.ts`: `Bentuk`, `Pertanyaan`, `Kartu` (tipe persis mockup), `daftarKartu(kasus: Kasus): Kartu[]`, `kurangOrang(kasus, id): 'keadaan' | 'waktu' | 'kabar' | null`, `petunjukOrang(kasus, kurang, id, milik): string`, `sebutTetap(kasus, milik, kunci): string`.
- Id pertanyaan: `urutan:<a>:<b>` (terurut abjad), `nikah:<milik>:<id>`, `pasangan:`, `anakSiapa:`, `anak:`, `ibu:`, `ayah:`, `orangTua:`, `kakekNenek:`, `saudara:`, `jauh:`, `hamil:<milik>:<ibu>`, `agama:`, `sebab:`. Jawaban bantu: `tempat:<id>`, `hilang:<id>`, `anakSiapa:<milik>:<id>`.

- [ ] **Step 1: Tulis uji yang gagal**, satu per temuan audit. Isi keluarganya dari kolom "Cara memunculkan" di audit.

| Uji | Asersi |
|---|---|
| A1, A9 | Tiap pertanyaan dengan `kurang !== null` punya `kunci`, `pilihan`, atau `calon` yang bisa ditekan |
| A2 | Ibu wafat sesudah almarhum: ada `hamil:PW:<ibu>` di kartu PW dengan pilihan Ya dan Tidak |
| A4, A5, C9 | Tiga almarhum: tepat satu `urutan:` per pasangan; pilihannya empat: dua nama, "Bersamaan", "Tidak ada yang tahu" |
| A6 | Semua kerabat wafat atau tidak ada: semua `kurang === null` |
| A7 | Ayah wafat sesudah almarhum: PW tidak muncul di `orang` pertanyaan mana pun |
| B2 | Ayah wafat sesudahnya: `nikah:<ayah>:<ibu>` ada, `pasangan:<ayah>` tidak ada sebelum itu dijawab |
| B3 | Dua istri, satu anak wafat sesudahnya: `ibu:<anak>` berisi kedua istri dan "Orang lain" |
| B4 | Almarhum tanpa istri dan anak, Ayah hidup, Ibu wafat sesudahnya: kartu Ibu memuat `orangTua:<ibu>` |
| B4b | Istri wafat, suami wafat sesudahnya: `anak:<suami>` ada |
| C1 | Istri wafat sesudahnya, tidak ada anak: `anakSiapa:<istri>` tidak ada |
| C2 | Dua istri wafat sesudahnya: anak yang sudah dijawab anak istri pertama tidak ada di `calon` `anakSiapa:` istri kedua |
| C3 | Ali hidup, Umi "Belum tahu", Ayah dan Ibu hidup: tidak ada `kakekNenek:PW` maupun `saudara:PW` |
| C4 | Pertanyaan susulan punya `tambahan.sebab` "Karena Umar wafat lebih dulu" dan letaknya tepat sesudah pertanyaan Umar |
| C5 | Kakak "Sudah wafat" tanpa waktu: `kurang` menyebut namanya; `rincian` memuatnya |
| C6 | Urutan yang sudah dijawab tetap ada di daftar beserta `pilihan` dan jawabannya, jadi "Ubah" tidak membuka kartu kosong |
| C7 | Almarhum beristri dua, Ayah wafat sesudahnya: tidak ada `hamil:<ayah>:<istri almarhum>` |
| C8 | Dua istri, lima anak, dua wafat sesudahnya: tepat 3 kartu |
| Jawaban tidak hilang | Ayah diganti menjadi wafat sesudah saudara dijawab: `saudara:PW` tetap ada dengan orang yang sama |
| Nenek | Ayah, ibu, dan nenek wafat; anak ada: `keterangan` menulis alasannya |

- [ ] **Step 2:** FAIL.
- [ ] **Step 3: Pindahkan dan sesuaikan.** Yang berbeda dari mockup:
  - `saatWafat` menganggap semua anggota kelompok yang sama sudah wafat [R13-10], dan memilih `penyebabWafat` lewat `mayit` (tidak ada lagi tanda pada orang).
  - `urutan:` mendapat dua pilihan tambahan (nilai `serentak`, `tidakDiketahui`). Di kelompok, `kurang` = null dan ringkasannya "{A} dan {B} wafat bersamaan" atau "Urutan {A} dan {B} tidak diketahui".
  - `alasanWaktu`: tiga larangan formulir di mockup dihapus. Yang tersisa: kelompok almarhum pertama harus berkeadaan sama.
  - Pilihan yang sedang tercentang untuk `agama:` dan `sebab:` dibaca dari `agama` dan `penyebabWafat`.
- [ ] **Step 4:** `pnpm --filter @waris/web test isian` → PASS.
- [ ] **Step 5: Commit** `feat(web): satu daftar pertanyaan untuk semua almarhum`

### Task 8: Perubahan isian

**Files:**
- Create: `apps/web/src/isian/perubahan.ts`
- Test: `apps/web/src/isian/__tests__/perubahan.test.ts`
- Asal: `mockup:pertanyaan.ts` baris 517–719

**Interfaces:**
- Consumes: Tugas 3 (`aturPenyebabWafat`, `MAKS_ORANG`), 4 (`tebakOrangTua: false`), 6, 7.
- Produces (semua murni, `Kasus` → `Kasus`): `tambahOrang(kasus, p, kunci)`, `hapusOrang(kasus, p, id)`, `aturKeadaan(kasus, p, id, 'hidup' | 'wafat' | 'belumTahu')`, `aturTetap(kasus, p, kunci, keadaan)`, `adakanTetap(kasus, p, kunci): [Kasus, IdOrang]`, `aturWaktu(kasus, p, id, waktu: Waktu)`, `aturHilang(kasus, id, hilang: boolean)`, `jawabPilihan(kasus, p, nilai)`, `centang(kasus, p, id, ya)`, `jawabAnakSiapa(kasus, p, id, ya)`, `jawabAda(kasus, p, ada)`.
- Produces: `alasanPenuh(kasus, p, kunci): string | null`, `rapikanOrang(sebelum: Kasus, sesudah: Kasus): { kasus: Kasus; lenyap: IdOrang[] }`.

- [ ] **Step 1: Tulis uji yang gagal**

```ts
test('B1b: "Tidak ada" untuk Ali tidak menghapus penyebab wafat almarhum pertama', () => {
  const sesudah = jawabPilihan(kasusB1, tanya(kasusB1, `sebab:${ali}`), 'tidak');
  expect(sesudah.penyebabWafat).toEqual({ PW: [badu] });
});
test('A3: centang di kartu Ali tercatat untuk Ali', () =>
  expect(centang(adaPenyebab, tanya(adaPenyebab, `sebab:${ali}`), badu, true).penyebabWafat?.[ali]).toEqual([badu]));
test('B5: menghapus Ali melaporkan anaknya', () => {
  const { kasus, lenyap } = rapikanOrang(aliBeranak, hapusOrang(aliBeranak, tanya(aliBeranak, 'anak:PW'), ali));
  expect(lenyap).toEqual(expect.arrayContaining([ali, cucu]));
  expect(kasus.graf.orang[cucu]).toBeUndefined();
});
test('almarhum kedua diganti "Masih hidup": kartunya hilang, keluarganya dilaporkan lalu dibuang', () => {
  const p = daftarKartu(aliPunyaKartu)[0]!.daftar.find(satu => satu.orang.includes(ali))!;
  const { kasus, lenyap } = rapikanOrang(aliPunyaKartu, aturKeadaan(aliPunyaKartu, p, ali, 'hidup'));
  expect(lenyap).toContain(istriAli);
  expect(daftarKartu(kasus).map(k => k.milik)).toEqual(['PW']);
  expect(orangNyata(kasus)).not.toContain(istriAli);
});
test('A5: "Bersamaan" di kartu urutan membuat kelompok', () =>
  expect(jawabPilihan(tigaAlmarhum, urutanAB, 'serentak').urutanWafat).toContainEqual({ anggota: [a, b], keadaan: 'serentak' }));
test('kelompok dipisah lagi saat dipilih siapa yang lebih dulu', () =>
  expect(jawabPilihan(kelompokAB, urutanAB, b).urutanWafat.slice(0, 2)).toEqual([b, a]));
test('batas punya alasan', () => {
  expect(alasanPenuh(empatIstri, tanya(empatIstri, 'pasangan:PW'), 'ISTRI')).toBe('Istri paling banyak 4.');
  expect(alasanPenuh(empatIstriSatuWafat, tanya(empatIstriSatuWafat, 'pasangan:PW'), 'ISTRI')).toBeNull();
  expect(alasanPenuh(keluarga200, tanya(keluarga200, 'anak:PW'), 'ANAK_LK')).toBe('Satu kasus paling banyak 200 orang.');
});
```

  Tambahkan angka B2–B4 lewat `jalankan(kasus)`, setelah kasusnya diisi hanya dengan fungsi di atas:

| Kasus | Harapan |
|---|---|
| B2: anak lk, Ayah wafat sesudahnya, Ibu masih istrinya | Ibu 9/48 |
| B3: istri Ani dan Bela, dua anak lk dari Ani, satu wafat sesudahnya | Ani 10/48, Bela 3/48 |
| B4b = KB 12.6 contoh 1: suami, ibu, saudara lk kandung; suami wafat meninggalkan anak lk dan pr | jami'ah 6: ibu 2, saudara 1, anak lk 2, anak pr 1 |
| MG1, diisi dari kartu | jami'ah 16: WB 1, SB 10, WC 1, DC 4 |

- [ ] **Step 2:** FAIL. **Step 3:** pindahkan; `terapkanCentang` memakai `aturPenyebabWafat(kasus, p.milik, …)` untuk semua almarhum. Menjawab `sebab:` milik almarhum kedua menghapus `penyebabDipindah`. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(web): perubahan isian lewat satu pintu, yang ikut terhapus dilaporkan`

### Task 9: Pembagian dan penjelasan

**Files:**
- Create: `apps/web/src/isian/{pembagian,penjelasan}.ts`; Test: `apps/web/src/isian/__tests__/penjelasan.test.ts`
- Asal: `mockup:hasil.ts`, `mockup:pertanyaan.ts` baris 114–117 dan 144–181, uji terkait di `mockup:pertanyaan.test.ts:96-131`

**Interfaces:**
- Produces `pembagian.ts`: `interface HasilHarta { harta: string; status: 'ya' | 'tidak' | 'belum'; teks: string; sebab: Teks }`, `penerimaHarta(kasus, mayit): Set<IdOrang> | null`, `kartuLengkap(kasus, mayit): boolean`, `hasilTiapHarta(kasus, id): HasilHarta[]`.
- Produces `penjelasan.ts`: `interface BarisPenjelasan { label: string; isi: Teks; kosong?: true }`, `interface Penjelasan { judul: string; baris: BarisPenjelasan[]; bisaDiubah: boolean; adaKosong: boolean }`, `jelaskanOrang(kasus, id): Penjelasan | null`.

- [ ] **Step 1:** Pindahkan empat uji penjelasan dari mockup, lalu tambah: penyebab wafat Ali → harta Ali "Tidak mendapat bagian" dengan sebab "Menjadi penyebab wafatnya Ali", sementara harta almarhum pertama "Mendapat bagian"; anggota kelompok yang wafat bersamaan tidak menerima harta anggota lainnya.
- [ ] **Step 2:** FAIL. **Step 3:** pindahkan; buang pengecualian `jawab['sebab:…']` (engine sekarang bisa). `hitungBagian` dan `masihAdaYangBelumPasti` tidak ikut dipindah, hanya dipakai dialog mockup. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(web): bagian tiap orang per harta beserta alasannya dari engine`

### Task 10: Susunan pohon

**Files:**
- Create: `apps/web/src/isian/pohon/{tata,ringkas}.ts`; Test: `apps/web/src/isian/pohon/__tests__/{tata,ekstrem}.test.ts`, alat `ekstrem.ts`, `tata.periksa.ts`
- Asal: berkas bernama sama di mockup

**Interfaces:**
- Produces `tata.ts`: `Ukuran { lebar; tinggi }`, `Tata`, `tataPohon(graf, ukuran, lebarMaks?): Tata`, `adalahLipatan(id)`, `lipatYangWafat(graf, sudahWafat)`.
- Produces `ringkas.ts`: `Lipatan { sebutan: string; isi: IdOrang[] }`, `GrafRingkas`, `ringkaskanSampaiMuat(graf, muat, jangan, dibuka?): GrafRingkas`.

- [ ] **Step 1:** Pindahkan kedua berkas uji (6 uji susunan termasuk 150 keluarga acak, dan 4 keluarga ekstrem) → FAIL. **Step 2:** pindahkan modul. **Step 3:** `pnpm --filter @waris/web test pohon` → PASS.
- [ ] **Step 4: Commit** `feat(web): susunan pohon keluarga per generasi yang bisa dilipat`

### Task 11: Robot tombol dan kecepatan

**Files:**
- Create: `apps/web/src/isian/__tests__/{robotTombol,kecepatan}.test.ts`
- Modify: `siapaDitanya.ts` dan `kerabat.ts` bila target belum tercapai
- Asal: `mockup:peta.test.ts`, `mockup:pertanyaan.test.ts:29-63`

- [ ] **Step 1: Pindahkan robotnya**, dengan dua janji:
  - tiap tombol yang tampil, sesudah ditekan, terpilih; atau punya alasan tertulis; atau `lenyap` melaporkan orang yang ikut hilang;
  - di tiap langkah, `orangNyata(kasus)` sama persis dengan gabungan `orang` di semua pertanyaan, dan mengisi maju selalu selesai dalam < 400 langkah.

  Tambahkan pilihan bersamaan di almarhum kedua dan ketiga. Waktu jalan bawaan paling lama ±20 detik; `BENIH` dan jumlah putaran bisa diatur lewat variabel lingkungan untuk uji yang lebih panjang.
- [ ] **Step 2: Tulis uji kecepatan**, dijalankan hanya dengan `UKUR=1` supaya CI tidak rapuh: median lima kali `daftarKartu` sesudah satu jawaban. Keluarga "Besar tapi wajar" < 150 ms, "Dua istri, tiga generasi" < 500 ms, "Empat istri, ayah menikah lagi" < 500 ms.
- [ ] **Step 3:** Jalankan `UKUR=1 pnpm --filter @waris/web test kecepatan`. Di mockup: ±100, ±200, dan ±660 ms, jadi yang ketiga masih gagal. Ukur dengan profil sebelum mengubah; dugaan pertama: kunci simpanan `ingat` menyusun JSON seluruh graf untuk tiap pertanyaan, padahal cukup sekali per keadaan.
- [ ] **Step 4:** Robot dan kecepatan → PASS.
- [ ] **Step 5: Commit** `test(web): robot menekan semua tombol isian; hitungan pertanyaan dipercepat`

---

# Tahap 3. Layar Keluarga

### Task 12: Kartu, dialog, dan bar bawah

**Files:**
- Create: `apps/web/src/layar/keluarga/{LangkahKeluarga,KartuAlmarhum,PertanyaanTerbuka,BarisJawaban,KemajuanIsian}.tsx`, `apps/web/src/gaya/isian.css`
- Modify: `apps/web/src/layar/Wizard.tsx`, `apps/web/src/layar/wizard/{BarBawah.tsx,validasi.ts}`
- Test: `apps/web/src/__tests__/langkahKeluarga.test.tsx`
- Asal: `mockup:{main.tsx,Kartu.tsx,mockup.css,layar.test.tsx}`, `BarBawah` di patch

**Interfaces:**
- Consumes: Tugas 6–9.
- Produces: `LangkahKeluarga({ kasus, ubah, tertahan, fokusOrang, fokusTanya }: { kasus: Kasus; ubah: (f: (k: Kasus) => Kasus) => void; tertahan: number; fokusOrang?: { id: IdOrang; kali: number }; fokusTanya?: string })`. `tertahan` bertambah tiap "Lanjut: Periksa" ditekan saat belum lengkap.
- Produces di `isian/pertanyaan.ts`: `ringkasKelengkapan(kasus: Kasus): { sisa: number; pertama: Pertanyaan | null; adaKerabatHidup: boolean }`, dipakai `validasi.ts`, bar bawah, dan `statusPeriksa` (Tugas 14).

- [ ] **Step 1: Pindahkan uji layar** (12 uji di `mockup:layar.test.tsx`; tiga uji pohon ikut Tugas 13) supaya merender `Wizard` dengan kasus nyata, dan tambahkan:

```tsx
test('Batal di dialog: kasus persis seperti sebelumnya', async () => {
  const sebelum = kasusSekarang();
  await klik(tombol('Hapus Ali'));
  expect(dialog()).toHaveTextContent('Yang ikut terhapus: Anak laki-laki dari Ali.');
  await klik(tombol('Batal'));
  expect(kasusSekarang()).toEqual(sebelum);
});
test('dimuat ulang di tengah isian: jawaban dan pertanyaan yang terbuka sama', async () => {
  // istri "Tidak", anak "Ya" tanpa orang
  const sebelum = document.querySelector('.kanvas-keluarga')!.textContent;
  muatUlang();   // lepas, baca dari penyimpanan, render lagi
  expect(document.querySelector('.kanvas-keluarga')!.textContent).toBe(sebelum);
});
test('"Lanjut: Periksa" yang belum bisa: menjelaskan dan pindah ke pertanyaan pertama yang kosong', async () => {
  await klik(tombol('Lanjut: Periksa'));
  expect(bar()).toHaveTextContent('Belum bisa lanjut, masih ada 3 pertanyaan.');
  expect(document.activeElement).toBe(document.getElementById('tanya-aktif'));
});
test('A6: tanpa kerabat yang hidup boleh lanjut', async () => {
  expect(bar()).toHaveTextContent('Belum ada kerabat yang masih hidup. Kalau memang tidak ada, lanjutkan.');
  await klik(tombol('Lanjut: Periksa'));
  expect(stepperAktif()).toBe(4);
});
test('tidak ada tombol nonaktif', () => expect(document.querySelectorAll('.kanvas-keluarga button:disabled')).toHaveLength(0));
```

- [ ] **Step 2:** FAIL.
- [ ] **Step 3: Implementasi.** Keadaan layar (`dibuka`, `tandai`, `baru`, `ditunda`) tetap di `LangkahKeluarga`; `Wizard` tidak perlu tahu. Nama yang diketik tidak lewat `rapikanOrang`. Dialog memakai `DialogKonfirmasi`. Gerak pindah kartu mengikuti `geraknyaDikurangi()`. `bolehDiHasil` di `validasi.ts` tidak berubah, jadi kasus lama tetap langsung ke Hasil.
- [ ] **Step 4:** `pnpm --filter @waris/web test langkahKeluarga wizard validasi` → PASS. Uji kanvas lama yang memeriksa komponen yang diganti dihapus bersama komponennya di Tugas 14, bukan sekarang.
- [ ] **Step 5: Commit** `feat(web): langkah Keluarga, satu kartu per almarhum`

### Task 13: Pohon di langkah Keluarga

**Files:**
- Create: `apps/web/src/layar/keluarga/{PohonKeluarga,PohonIsian}.tsx`, `apps/web/src/gaya/pohonKeluarga.css`
- Modify: `apps/web/src/layar/wizard/PanggungPohon.tsx`, `apps/web/src/hasil/PohonLayarPenuh.tsx` (sesuai patch)
- Test: `apps/web/src/__tests__/pohonIsian.test.tsx`
- Asal: `mockup:Pohon.tsx`

**Interfaces:**
- Produces:

```ts
export interface IsiKotak { warna: string; judul: string; hubungan: string; keadaan: string; isi?: ReactNode }
export function PohonKeluarga(props: {
  graf: GrafKeluarga; isi: (id: IdOrang) => IsiKotak; tetapTampil: (id: IdOrang) => boolean;
  sudahWafat: (id: IdOrang) => boolean; adaBelumLengkap?: (id: IdOrang) => boolean;
  saatPilih?: (id: IdOrang) => void; tooltip?: (id: IdOrang) => ReactNode; kepala?: ReactNode;
}): JSX.Element;
export function PohonIsian(props: { kasus: Kasus; sedangDiisi: IdOrang; saatPilih: (id: IdOrang) => void }): JSX.Element;
```

  Tiap kotak orang membawa `data-orang={id}`, sama seperti pohon lama.

- [ ] **Step 1: Pindahkan uji pohon** dari `mockup:layar.test.tsx` (tooltip, pilihan harta, satu almarhum tanpa pilihan harta), dan tambahkan: menekan kotak orang membuka pertanyaannya; di jendela 1366 px pohon lengkap keluarga "Dua istri, tiga generasi" tidak menaruh anak bersusun ke bawah (semua anak dari satu pasangan ber-`y` sama); di 390 px boleh; kelompok yang dibuka tidak membuka kelompok lain.
- [ ] **Step 2:** FAIL. **Step 3:** pisahkan gambar (`PohonKeluarga`: tata, garis, lipatan, layar penuh, `LEBAR_LAYAR_HP = 640`, `user-select: none`, posisi tooltip memakai `clientWidth`) dari isi khusus isian (`PohonIsian`: warna per harta, tooltip). **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(web): pohon keluarga baru di langkah Keluarga`

### Task 14: Pindahkan pemakai lama, hapus kode lama

**Files:**
- Modify: `apps/web/src/{lab,belumPasti,statusPeriksa,antreanUrutan,ujiHipotetis}.ts`, `hasil/teksAlasan.ts`, `layar/{Hasil,Wizard}.tsx`, `layar/periksa/{BabakKisah,UbahDipandu,JawabKeadaan,BelumPasti}.tsx`, `packages/latihan/src/kasus.ts`
- Delete: `apps/web/src/{kelompok,isianBagian,halLain,statusKeluarga,ringkasanBagian}.ts`, `keadaanBaris.ts` bila sudah tanpa pemakai, komponen lama di `layar/keluarga/`, `layar/wizard/PohonKeluarga.tsx` bila tanpa pemakai, dan ujinya
- Test: `packages/latihan/src/__tests__/kasusV5.test.ts`, `apps/web/src/__tests__/{statusPeriksa,lab,wizardPeriksa}.test.*`

**Interfaces:**
- Produces di `isian/pertanyaan.ts`: `tempatOrang(kasus: Kasus, id: IdOrang): Pertanyaan | undefined`, pengganti `bagianDariOrang`. `AksiPeriksa` jenis `keluarga` membawa `idTanya` menggantikan `idBagian`.
- `Kasus` kehilangan `kelompokDijawab`, `hamilDijawab`, `urutanDijawab`, dan `belumPasti` jenis `urutan`.

- [ ] **Step 1: Tulis uji migrasi jawaban yang gagal**

```ts
test('jawaban versi 4 terbawa: tidak ada yang ditanya ulang bila memang sudah dijawab', () => {
  const kasus = baca(v4({ kelompokDijawab: { PW: ['pasangan', 'anak', 'saudara', 'jauh', 'halLain'] }, hamilDijawab: ['SITI'] }));
  expect(kasus.jawaban).toMatchObject({ 'saudara:PW': 'tidak', 'jauh:PW': 'tidak', 'agama:PW': 'ya', 'sebab:PW': 'tidak', 'hamil:PW:SITI': 'tidak' });
});
test('yang berisi orang menjadi "ya", bukan "tidak"', () => expect(baca(v4DenganIstri).jawaban).toMatchObject({ 'pasangan:PW': 'ya' }));
test('urutan "bersamaan atau tidak tahu" versi 4 menjadi kelompok; "belum tahu" ditanya lagi', () => {
  expect(baca(v4Urutan({ bersamaan: true })).urutanWafat).toEqual([{ anggota: ['ALI', 'BADU'], keadaan: 'tidakDiketahui' }]);
  const belum = baca(v4Urutan({ bersamaan: false }));
  expect(belum.urutanWafat).toEqual(['ALI', 'BADU']);
  expect(tanya(belum, 'urutan:ALI:BADU')?.kurang).not.toBeNull();
});
test('kasus lama yang kurang lengkap tetap bisa dibuka di Hasil', () => {
  expect(bolehDiHasil(kasusLamaB4)).toBe(true);
  expect(ringkasKelengkapan(kasusLamaB4).sisa).toBeGreaterThan(0);
});
```

- [ ] **Step 2:** FAIL. **Step 3:** migrasi: `pasangan`, `anak`, `saudara`, dan `jauh` yang ada di `kelompokDijawab` → `ya` bila berisi orang, selain itu `tidak`; `halLain` → `agama` dan `sebab` menurut isi graf dan `penyebabWafat`; `hamilDijawab` → `ya` bila ada janinnya; `belumPasti` jenis `urutan` dengan `bersamaan: true` dan bersebelahan di urutan → kelompok `tidakDiketahui` [R13-10], sedangkan `bersamaan: false` (memang belum dijawab) dibuang supaya urutannya ditanya lagi. Lalu pindahkan pemakai satu per satu dan hapus.
- [ ] **Step 4:** Pilihan "pernah tahu, lalu lupa" di Periksa tetap ada untuk almarhum pertama. Untuk almarhum berikutnya pilihannya tampil dengan alasan "Belum bisa dihitung di aplikasi ini kalau yang wafat lebih dari satu rombongan." Uji: ditekan → kasus tidak berubah, alasannya terbaca pembaca layar (`aria-describedby`).
- [ ] **Step 5:** `grep -rn "kelompokDijawab\|hamilDijawab\|urutanDijawab\|bagianDariOrang\|daftarBagian\|statusKeluarga" apps packages --include=*.ts --include=*.tsx` hanya menyisakan pembaca versi 4 di `kasus.ts` dan ujinya. `pnpm test && pnpm typecheck` → PASS. Hapus kunci diksi yang tidak lagi dipakai.
- [ ] **Step 6: Periksa di browser** (`preview_start`) pada 390×844, 768×1024, 844×390, dan 1366×768 berdampingan dengan `docs/design/mockup-isian-per-almarhum.html`: satu almarhum; tiga almarhum; 54 orang. Konsol bersih. Satu keluarga lengkap diisi hanya dengan keyboard.
- [ ] **Step 7: Commit** `refactor(web): isian lama dihapus, semua layar membaca daftar pertanyaan yang sama`

**Titik tinjau pemilik:** sesudah tugas ini aplikasinya bisa dicoba dan cabangnya boleh digabung.

---

# Tahap 4. Yang belum ada di mockup

### Task 15: Khuntsa, saudara kakek, wafat sesudah dibagi, "Kamu siapanya"

**Files:**
- Modify: `apps/web/src/isian/{pertanyaan,perubahan,waktuWafat}.ts`, `apps/web/src/layar/keluarga/{PertanyaanTerbuka,LangkahKeluarga}.tsx`
- Test: `apps/web/src/__tests__/isianLanjutan.test.tsx`

**Interfaces:**
- Produces: `Waktu` ditambah `'sesudahDibagi'`; `aturKhuntsa(kasus, id, keadaan: Orang['khuntsa'] | null): Kasus`; id pertanyaan `saudaraKakek:<kakek>` dan `kamu`.

- [ ] **Step 1: Tulis uji yang gagal**, tiap baris spec bagian 8:

| Hal | Asersi |
|---|---|
| Khuntsa | Tautan "Jenis kelaminnya belum jelas" hanya untuk kunci di `KHUNTSA_MUNGKIN` [R13-9]; dipilih → `orang.khuntsa` terisi, bisa dibatalkan |
| Saudara kakek [R03-2] | Laki-laki tanpa istri dan anak, ayah, ibu, kakek, dan nenek wafat, tanpa saudara dan paman: `saudaraKakek:<kakek>` ada, dan menjorok karena kakek wafat. Bila ada anak laki-laki: tidak ada |
| Wafat sesudah dibagi | Pilihan "Sesudah hartanya dibagi" hanya saat `pintu === 'sudah'`; dipilih → masuk `wafatSesudahDibagi`, tidak mendapat kartu, dan tetap menerima bagian |
| Tahun wafat | Tidak ditanya di langkah ini; `kasus.waktu` yang tersimpan tetap ada sesudah satu jawaban diubah |
| Cerai atau nikah sesudah wafat | Tetap bisa ditambah di Periksa; `peristiwa` tersimpan tidak hilang saat Keluarga diubah |
| "Kamu siapanya almarhum?" | Muncul paling akhir, ada tautan "Lewati"; tidak dihitung di `sisa` |

- [ ] **Step 2:** FAIL. **Step 3:** implementasi. **Step 4:** PASS, termasuk robot Tugas 11 dengan pilihan baru.
- [ ] **Step 5: Commit** `feat(web): khuntsa, saudara kakek, dan wafat sesudah harta dibagi di isian baru`

### Task 16: Harta orang yang wafat bersamaan almarhum pertama

**Files:**
- Modify: `apps/web/src/layar/wizard/LangkahHarta.tsx`, `apps/web/src/isian/{pertanyaan,siapaDitanya}.ts`, `apps/web/src/layar/periksa/BabakKisah.tsx`
- Test: `apps/web/src/__tests__/hartaBersamaan.test.tsx`

**Interfaces:** Consumes: `kasus.gharqa.tirkah`. `daftarKartu` memberi kartu untuk anggota `gharqa` yang hartanya > 0, sesudah kartu almarhum pertama.

- [ ] **Step 1: Tulis uji yang gagal:** Ahmad dan anaknya Ali wafat bersamaan.
  - Langkah Harta menampilkan "Harta Ali" (satu isian per orang) hanya bila ada yang wafat bersamaan.
  - Periksa menampilkan tautan "Isi harta Ali" yang membuka langkah Harta, karena wafat bersamaan baru diketahui di langkah Keluarga.
  - Harta Ali Rp 0: tidak ada kartu Ali. Harta Ali Rp 120.000.000: ada kartu Ali yang menanyakan istri dan anaknya; Ahmad tidak ditanya di sana [R13-10].
  - Hasil: harta Ali dibagi terpisah, Ahmad tidak menerima.
- [ ] **Step 2:** FAIL. **Step 3:** implementasi. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(web): harta orang yang wafat bersamaan diisi per orang`

### Task 17: Sepuluh pesan di langkah Almarhum, Harta, dan Periksa

**Files:**
- Modify: komponen langkah Almarhum (`LangkahPewaris`), `LangkahHarta.tsx`, `KewajibanOpsional.tsx`, layar Periksa, `validasi.ts`, `statusPeriksa.ts`, `snapshot.json`
- Test: `apps/web/src/__tests__/pesanLangkah.test.tsx`

- [ ] **Step 1: Tulis uji yang gagal**, satu per baris 1–10 di `docs/qa/pesan-langkah-lain-2026-12-23.md`. Tiap uji memunculkan keadaan di kolom "Kapan muncul" lalu mencocokkan **persis** kalimat di kolom "Usulan", termasuk tempatnya (dekat isian atau bar bawah). Baris 1 dan 9 juga memeriksa `aria-invalid="true"` pada pilihannya; baris 6 diuji dengan `1,5`, `abc`, `-1`, dan 16 angka; baris 10 dengan 3 dan 4 orang.
- [ ] **Step 2:** FAIL. **Step 3:** ubah diksi dan penempatannya. **Step 4:** PASS.
- [ ] **Step 5: Commit** `fix(web): sepuluh pesan langkah Almarhum, Harta, dan Periksa menyebut cara menjawabnya`

---

# Tahap 5. Pohon yang sama sampai Hasil

### Task 18: Pohon baru di Hasil dan Periksa

**Files:**
- Modify: `apps/web/src/layar/Hasil.tsx`, `apps/web/src/hasil/{PanelPohon,PohonLayarPenuh}.tsx`, `apps/web/src/layar/periksa/PohonKecil.tsx`
- Create: `apps/web/src/hasil/PohonHasil.tsx`
- Test: `apps/web/src/__tests__/pohonHasil.test.tsx`

**Interfaces:**
- Consumes: `PohonKeluarga` (Tugas 13); `isiNode` di `hasil/Pohon.tsx` (pecahan, nominal, terhalang, langkah Sinema).
- Produces: `PohonHasil` dengan props yang sama seperti `Pohon` sekarang, supaya `Hasil.tsx` hanya mengganti impor. `Pohon` lama tetap dipakai Beranda, Lab, dan Materi.

- [ ] **Step 1: Tulis uji yang gagal:**
  - kasus dua istri: urutan kiri-ke-kanan tiap generasi (`data-orang`) sama di `PohonIsian` dan `PohonHasil`;
  - pecahan, nominal, "terhalang" beserta alasannya, sorotan langkah, dan menekan orang (modal) bekerja seperti uji `Pohon` yang ada;
  - penerima bagian tidak pernah masuk kotak lipatan;
  - `terbangAngka` dan rekam video menemukan kotaknya lewat `data-orang`.
- [ ] **Step 2:** FAIL. **Step 3:** ekspor `isiNode` sebagai fungsi dari `Pohon.tsx` dan pakai lewat `IsiKotak.isi`; jangan disalin. **Step 4:** `pnpm test && pnpm typecheck` → PASS.
- [ ] **Step 5: Periksa di browser** pada empat ukuran: Keluarga → Periksa → Hasil untuk satu almarhum, tiga almarhum, MG1, dan 54 orang; mode Sinema sekali putar penuh.
- [ ] **Step 6: Commit** `feat(web): Hasil dan Periksa memakai pohon yang sama dengan isian`

---

## Sesudah semua tugas

1. `BENIH` robot dijalankan lebih panjang sekali (±10 menit) di latar.
2. Tinjauan seluruh cabang oleh satu peninjau baru: angka waris, data lama, dan lima butir Review Focus lebih dulu.
3. Tanyakan ke pemilik sebelum menggabungkan. Tautan kasus yang dibagikan dari versi baru tidak bisa dibuka di aplikasi versi lama yang masih terbuka; pesannya sudah mengajak memuat ulang.
