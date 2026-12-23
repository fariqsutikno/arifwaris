// Uji `cari_kb` terhadap KB NYATA pada basis LOKAL (`pnpm db:tes:kb`, perlu `pnpm db:mulai`): semua potongan dari `pnpm amin:kb` dimuat
// dalam SATU transaksi yang di-rollback (tabel kb_potongan tidak berubah), lalu pertanyaan alami dijalankan lewat RPC asli.
// Pertanyaan alami harus menemukan potongan bab yang relevan; potongan overlay tidak boleh keluar untuk kartu [SYF].
// Basis lokal harus belum berisi kb_potongan lain (setelah `pnpm db:reset` kosong); bila sudah terisi, hasil bisa bercampur.
import assert from 'node:assert/strict';
import { bacaKbSebagaiJson, jalankanSql, sqlCariKb, sqlMuatKb } from './amin-kb/basis-lokal';
import { perluasPertanyaan } from '../supabase/functions/amin/logika.ts';

const BATAS = 6;
// [pertanyaan alami, pola id potongan yang minimal salah satunya harus muncul]
const KASUS: [string, RegExp][] = [
  ['Berapa bagian istri kalau ada anak?', /^04\/4-4/],
  ['Apa yang dimaksud ashabah?', /^05\//],
  ['Kenapa saudara tidak dapat bagian kalau ada anak laki-laki?', /^06\//],
  ['Apa itu radd dan kapan terjadi?', /^09\//],
  ['Bagaimana pembagian untuk suami kalau istri tidak punya anak?', /^04\/4-3/],
  ['Apa itu aul?', /^09\//],
];
const PERTANYAAN_OVERLAY = 'Apa pendapat Hanbali tentang nenek?';

const json = bacaKbSebagaiJson();

// Kueri yang dikirim ke RPC = hasil perluasPertanyaan (sinonim glosarium) seperti di alur.ts; label hasil memakai pertanyaan asli.
const tanya = (q: string, madzhab: string) => sqlCariKb(q, perluasPertanyaan(q), BATAS, madzhab);
const sql = `${sqlMuatKb(json)}
${KASUS.map(([q]) => tanya(q, 'SYF')).join('\n')}
${tanya(PERTANYAAN_OVERLAY, 'SYF')}
${tanya(PERTANYAAN_OVERLAY, 'HNB')}
rollback;`;
const keluaran = jalankanSql(sql);
const hasil = new Map<string, string[][]>(keluaran.filter(b => b.includes('|')).map(b => { const [q = '', m = '', daftar = ''] = b.split('|'); return [`${q}|${m}`, daftar ? daftar.split(',').map(d => d.split('~')) : []]; }));

for (const [q, pola] of KASUS) {
  const baris = hasil.get(`${q}|SYF`);
  assert.ok(baris && baris.length >= 1, `0 potongan untuk "${q}"`);
  assert.ok(baris.some(([id = '']) => pola.test(id)), `tak ada potongan relevan ${pola} untuk "${q}": ${baris.map(b => b[0]).join(', ')}`);
  assert.ok(baris.every(([, m]) => m === 'SYF'), `potongan overlay keluar untuk kartu SYF: "${q}"`);
  console.log(`ok "${q}" → ${baris.map(b => b[0]).slice(0, 3).join(', ')}`);
}
assert.ok((hasil.get(`${PERTANYAAN_OVERLAY}|SYF`) ?? []).every(([, m]) => m === 'SYF'), 'overlay Hanbali bocor ke kartu SYF');
assert.ok((hasil.get(`${PERTANYAAN_OVERLAY}|HNB`) ?? []).some(([, m]) => m === 'HNB'), 'overlay Hanbali tak muncul untuk kartu HNB');
console.log('ok overlay: SYF tanpa potongan HNB; HNB memuatnya');
