// `pnpm amin:ukur-kb [--rinci] [--tanpa-perluasan] [--json <berkas>]`: mengukur akurasi `cari_kb` pada KB NYATA di basis LOKAL (perlu `pnpm db:mulai`).
// Memuat semua potongan dalam satu transaksi yang di-rollback, menjalankan tiap pertanyaan di pertanyaan.ts lewat RPC asli (dengan
// perluasPertanyaan seperti di alur.ts), lalu melaporkan recall@5 dan MRR: total dan per jenis. --rinci mencetak butir yang luput;
// --tanpa-perluasan mengirim pertanyaan apa adanya (tanpa sinonim dan akar kata) untuk memisahkan sumbangan perluasan dari peringkat.
import { writeFileSync } from 'node:fs';
import { perluasPertanyaan } from '../../supabase/functions/amin/logika.ts';
import { bacaKbSebagaiJson, jalankanSql, sqlCariKb, sqlMuatKb } from '../amin-kb/basis-lokal';
import { SOAL_UKUR } from './pertanyaan';
import { BATAS_PERINGKAT, harapanTakBertemu, peringkatPertama, ringkas, type HasilSoal, type PotonganHasil } from './ukur';

const argumen = process.argv.slice(2);
const kueri = argumen.includes('--tanpa-perluasan') ? (q: string) => q : perluasPertanyaan;
const json = bacaKbSebagaiJson();
const kb: PotonganHasil[] = (JSON.parse(json) as PotonganHasil[]).map(({ id, madzhab }) => ({ id, madzhab }));
const takBertemu = harapanTakBertemu(SOAL_UKUR, kb);
if (takBertemu.length) throw new Error(`harapan tak cocok ke potongan KB mana pun:\n${takBertemu.join('\n')}`);

const sql = `${sqlMuatKb(json)}\n${SOAL_UKUR.map(s => sqlCariKb(s.id, kueri(s.pertanyaan), BATAS_PERINGKAT, s.madzhab ?? 'SYF')).join('\n')}\nrollback;`;
const urutanMenurutSoal = new Map(jalankanSql(sql).filter(b => b.includes('|')).map(b => {
  const [id = '', , daftar = ''] = b.split('|');
  return [id, daftar ? daftar.split(',').map(d => { const [potongan = '', madzhab = ''] = d.split('~'); return { id: potongan, madzhab }; }) : []] as const;
}));
const hasil: HasilSoal[] = SOAL_UKUR.map(soal => ({ soal, urutan: urutanMenurutSoal.get(soal.id) ?? [] }));
const r = ringkas(hasil);

const persen = (x: number) => `${(x * 100).toFixed(1)}%`;
const baris = (nama: string, u: { n: number; recall5: number; mrr: number }) => `${nama.padEnd(10)} n=${String(u.n).padStart(3)}  recall@5 ${persen(u.recall5).padStart(6)}  MRR ${u.mrr.toFixed(3)}`;
console.log(`${SOAL_UKUR.length} pertanyaan, ${kb.length} potongan KB`);
console.log(baris('SEMUA', r.semua));
for (const [jenis, u] of Object.entries(r.perJenis)) console.log(baris(jenis, u));
console.log(`tanpa harapan (jawaban tak ada di KB): ${r.tanpaKb.n} soal, ${r.tanpaKb.kosong} tanpa hasil, rata-rata ${r.tanpaKb.rataHasil.toFixed(1)} potongan/soal`);

if (argumen.includes('--rinci')) {
  console.log('\nButir yang luput dari lima teratas:');
  for (const h of hasil.filter(x => x.soal.harapan.length && !((peringkatPertama(x) ?? 99) <= 5))) {
    console.log(`- ${h.soal.id} (peringkat ${peringkatPertama(h) ?? '>10'}): ${h.soal.pertanyaan}\n    harapan ${h.soal.harapan.join(', ')}\n    dapat   ${h.urutan.slice(0, 5).map(p => p.id).join(', ') || '(kosong)'}`);
  }
}
const tujuan = argumen[argumen.indexOf('--json') + 1];
if (argumen.includes('--json') && tujuan) writeFileSync(tujuan, JSON.stringify({ ringkasan: r, hasil: hasil.map(h => ({ id: h.soal.id, peringkat: peringkatPertama(h), urutan: h.urutan.map(p => p.id) })) }, null, 2) + '\n');
