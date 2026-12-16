// apps/web/src/__tests__/diksi.test.ts
// Spec "Diksi": ID di kode ⊆ ID di snapshot; ID di snapshot yang tidak dipakai kode dilaporkan.
import { expect, it, test } from 'vitest';
import { snapshotTerpasang } from '../konten/sumber';

const SUMBER = (import.meta as unknown as { glob: (pola: string[], opsi: object) => Record<string, string> })
  .glob(['../**/*.ts', '../**/*.tsx', '!../__tests__/**'], { query: '?raw', import: 'default', eager: true });
const ambil = (pola: RegExp) => new Set(Object.values(SUMBER).flatMap(isi => [...isi.matchAll(pola)].map(c => c[1]!)));
const KUNCI_T = ambil(/\bt\('([a-z0-9_]+(?:\.[a-z0-9_]+)+)'/g);
const SLUG_EDUKASI = ambil(/\bteksEdukasi\('([^']+)'\)/g);

test('tidak ada lagi t() berisi teks Indonesia', () => {
  const sisa = Object.entries(SUMBER).flatMap(([jalur, isi]) =>
    [...isi.matchAll(/\bt\((['"])(.*?)\1/g)].filter(c => !/^[a-z0-9_]+(\.[a-z0-9_]+)+$/.test(c[2]!)).map(c => `${jalur}: ${c[2]}`));
  expect(sisa).toEqual([]);
});

test('t() hanya menerima kunci literal (kunci dinamis lolos dari cek cakupan)', () => {
  const dinamis = Object.entries(SUMBER).flatMap(([jalur, isi]) =>
    isi.split('\n').filter(baris => !/^\s*(\/\/|\/?\*)/.test(baris) && !/function t\(/.test(baris))
      .filter(baris => /(?<![\w.])t\((?!['"])/.test(baris)).map(baris => `${jalur}: ${baris.trim()}`));
  expect(dinamis).toEqual([]);
});

test('tidak ada teks tampilan yang ditulis langsung di JSX (harus lewat t()/teksEdukasi supaya bisa disunting di portal)', () => {
  const TEKS_JSX = />([^<>{}]*\p{L}{3,}[^<>{}]*)</gu;
  const ATRIBUT = /\b(?:aria-label|title|placeholder|alt)="([^"]*\p{L}{3,}[^"]*)"/gu;
  const literal = Object.entries(SUMBER).filter(([jalur]) => jalur.endsWith('.tsx')).flatMap(([jalur, isi]) =>
    isi.split('\n').filter(baris => !/^\s*(\/\/|\/?\*)/.test(baris))
      .flatMap(baris => [...baris.matchAll(TEKS_JSX), ...baris.matchAll(ATRIBUT)])
      // `>` juga muncul di kode (generik, perbandingan); teks tampilan = kalimat berawal huruf kapital.
      .map(c => c[1]!.trim()).filter(teks => /^\p{Lu}[\p{L}\s,'’]*[.!?]?$/u.test(teks))
      .map(teks => `${jalur}: ${teks}`));
  expect(literal).toEqual([]);
});

test('setiap kunci diksi di kode ada di snapshot', () => {
  const ada = new Set(snapshotTerpasang().diksi.map(d => d.kunci));
  expect([...KUNCI_T].filter(kunci => !ada.has(kunci))).toEqual([]);
});

// CPY-018/CPY-023: register baku. Kunci di KUNCI_MENUNGGU masih bergaul di branch ini dan sudah diganti di claude/saran-web-jurnal; kosongkan daftar setelah branch itu digabung.
const KATA_TERLARANG = /\b(hutang|nggak|gampang|anda|nyoba|nebak|ngapain|waduh|bentar|banget)\b|&/i;
const KUNCI_MENUNGGU = new Set(['hitung.bentar_masih_ada_yang_perlu_diisi', 'hitung.habis_ini_ngapain', 'hitung.kamu_belum_nyoba_jawab_sama_sekali', 'hitung.ada_angka_yang_nggak_bulat_dibulatkan', 'hitung.file_nya_nggak_bisa_dibuka_pesan', 'hitung.semua_jawaban_langsung_kebuka_kamu_nggak', 'hitung.waduh_ada_yang_nggak_beres_di']);

test('teks diksi memakai register baku: tanpa kata gaul, "hutang", "Anda", atau "&"', () => {
  const kena = snapshotTerpasang().diksi
    .filter(d => !d.kunci.startsWith('narasi.arab.') && !KUNCI_MENUNGGU.has(d.kunci))
    .filter(d => KATA_TERLARANG.test(d.id.replace(/\{[a-z0-9_]+\}/g, '')))
    .map(d => `${d.kunci}: ${d.id}`);
  expect(kena).toEqual([]);
});

// Keputusan pemilik 2026-12-16 (T236b): istilah fikih baku tidak diterjemahkan (KB bab 15). Arti awam hanya sekali di kemunculan pertama,
// jadi "harta peninggalan" hanya boleh muncul sebagai penjelas dalam kurung atau klausa yang menyertai kata "tirkah".
const TERJEMAHAN_TERLARANG = /diperlakukan seperti|harta yang dibagi|harta bersih/i;
const PENJELAS_TIRKAH = /tirkah \(harta peninggalan\)|harta peninggalan \(\{?tirkah\}?\)/i;

test('istilah fikih baku tidak diterjemahkan: tirkah, tirkah bersih, tanzil, mas\'alah', () => {
  const kena = snapshotTerpasang().diksi
    .filter(d => !d.kunci.startsWith('narasi.arab.'))
    .filter(d => TERJEMAHAN_TERLARANG.test(d.id) || (/harta peninggalan/i.test(d.id) && !PENJELAS_TIRKAH.test(d.id))
      || (/^(narasi\.taqdir|narasi\.langkah\.taqdir)\./.test(d.kunci) && /\bperhitungan\b(?! pembagian)/.test(d.id)))
    .map(d => `${d.kunci}: ${d.id}`);
  expect(kena).toEqual([]);
});

test('setiap teksEdukasi di kode ada di snapshot', () => {
  const ada = new Set(snapshotTerpasang().konten.filter(b => b.jenis === 'teks_edukasi').map(b => b.slug));
  expect([...SLUG_EDUKASI].filter(slug => !ada.has(slug))).toEqual([]);
});

test('kunci snapshot yang tidak dipakai kode dilaporkan', () => {
  const tidakDipakai = snapshotTerpasang().diksi.map(d => d.kunci).filter(kunci => !KUNCI_T.has(kunci) && !kunci.startsWith('narasi.'));
  if (tidakDipakai.length) console.warn(`diksi tidak dipakai kode (${tidakDipakai.length}):`, tidakDipakai);
});

it('isian uang dengan angka Arab dibaca sama dengan angka Latin', async () => {
  const { bacaInputUang } = await import('../format');
  expect(bacaInputUang('١٢٠٬٠٠٠')).toBe(120000n);
});

/** Batas keterbacaan CPY-039: kalimat penjelasan hasil yang lebih panjang dari ini sulit diikuti awam. */
const KATA_MAKS_PER_KALIMAT = 25;

test('tiap kalimat teks penjelasan hasil (narasi, hasil, AMIN) paling banyak 25 kata', () => {
  const terlalu = snapshotTerpasang().diksi.filter(d => /^(narasi|hasil|amin)\./.test(d.kunci)).flatMap(d =>
    d.id.split(/(?<=[.!?])\s+/).filter(kalimat => (kalimat.match(/\p{L}+|\p{N}+/gu) ?? []).length > KATA_MAKS_PER_KALIMAT).map(kalimat => `${d.kunci}: ${kalimat}`));
  expect(terlalu).toEqual([]);
});
