// `pnpm amin:ukur-kb [--rinci] [--tanpa-perluasan] [--cadangan] [--json <berkas>]`: mengukur akurasi `cari_kb` pada KB NYATA di basis LOKAL
// (perlu `pnpm db:mulai`). Memuat semua potongan dalam satu transaksi yang di-rollback, menjalankan tiap pertanyaan di pertanyaan.ts lewat RPC
// asli (dengan perluasPertanyaan seperti di alur.ts), lalu melaporkan recall@5 dan MRR: total dan per jenis. --rinci mencetak butir yang luput;
// --tanpa-perluasan mengirim pertanyaan apa adanya (tanpa sinonim dan akar kata) untuk memisahkan sumbangan perluasan dari peringkat;
// --cadangan menjalankan juga tingkat C untuk soal yang pencariannya lemah: butuh secret AMIN_PENYEDIA (shell atau scripts/.env, diisi pemilik),
// memanggil penyedia sungguhan (satu panggilan murah per soal terpicu) lalu melaporkan angka SESUDAH cadangan.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { bacaKataKunci, bacaPenyedia, gabungHasilCadangan, KB_PERTAHANKAN_AWAL, KB_POTONGAN_MIN, KB_SKOR_RENDAH, pencarianLemah, perluasPertanyaan, SUHU_KATA_KUNCI, susunPesanKataKunci, SUMBER_POTONGAN_MAKS } from '../../supabase/functions/amin/logika.ts';
import { panggilPenyedia } from '../../supabase/functions/amin/penyedia.ts';
import { bacaKbSebagaiJson, jalankanSql, sqlCariKb, sqlMuatKb } from '../amin-kb/basis-lokal';
import { SOAL_UKUR, type SoalUkur } from './pertanyaan';
import { BATAS_PERINGKAT, harapanTakBertemu, peringkatPertama, ringkas, ukurCadangan, type HasilSoal, type PotonganHasil, type Ringkasan } from './ukur';

const argumen = process.argv.slice(2);
const nilai = (bendera: string) => (argumen.includes(bendera) ? argumen[argumen.indexOf(bendera) + 1] : undefined);
// Opsi penyetelan tingkat C: --ambang (skor lemah), --pertahankan (awal teratas yang dijaga), --kueri-gabung (OR dengan kueri asli), --min-skor (potongan cadangan di bawah ini dibuang), --cache (simpan kata kunci agar varian sebanding dan hemat panggilan)
const ambang = Number(nilai('--ambang') ?? KB_SKOR_RENDAH);
const pertahankan = Number(nilai('--pertahankan') ?? KB_PERTAHANKAN_AWAL);
const minSkor = Number(nilai('--min-skor') ?? 0);
const berkasCache = nilai('--cache');
const kueri = argumen.includes('--tanpa-perluasan') ? (q: string) => q : perluasPertanyaan;
const json = bacaKbSebagaiJson();
const kb: PotonganHasil[] = (JSON.parse(json) as PotonganHasil[]).map(({ id, madzhab }) => ({ id, madzhab }));
const takBertemu = harapanTakBertemu(SOAL_UKUR, kb);
if (takBertemu.length) throw new Error(`harapan tak cocok ke potongan KB mana pun:\n${takBertemu.join('\n')}`);

/** Satu transaksi (di-rollback) yang menjalankan semua kueri; hasil berurut seperti cari_kb, dengan skor. */
function cari(daftar: readonly { id: string; teks: string; madzhab: string }[]): Map<string, PotonganHasil[]> {
  const sql = `${sqlMuatKb(json)}\n${daftar.map(d => sqlCariKb(d.id, d.teks, BATAS_PERINGKAT, d.madzhab)).join('\n')}\nrollback;`;
  return new Map(jalankanSql(sql).filter(b => b.includes('|')).map(b => {
    const [id = '', , baris = ''] = b.split('|');
    return [id, baris ? baris.split(',').map(d => { const [potongan = '', madzhab = '', skor = ''] = d.split('~'); return { id: potongan, madzhab, skor: Number(skor) }; }) : []] as const;
  }));
}
const madzhabSoal = (s: SoalUkur) => s.madzhab ?? 'SYF';

const awal = cari(SOAL_UKUR.map(s => ({ id: s.id, teks: kueri(s.pertanyaan), madzhab: madzhabSoal(s) })));
const hasil: HasilSoal[] = SOAL_UKUR.map(soal => ({ soal, urutan: awal.get(soal.id) ?? [] }));

const persen = (x: number) => `${(x * 100).toFixed(1)}%`;
const baris = (nama: string, u: { n: number; recall5: number; mrr: number }) => `${nama.padEnd(10)} n=${String(u.n).padStart(3)}  recall@5 ${persen(u.recall5).padStart(6)}  MRR ${u.mrr.toFixed(3)}`;
function cetak(judul: string, r: Ringkasan) {
  console.log(`${judul}\n${baris('SEMUA', r.semua)}`);
  for (const [jenis, u] of Object.entries(r.perJenis)) console.log(baris(jenis, u));
  console.log(`tanpa harapan (jawaban tak ada di KB): ${r.tanpaKb.n} soal, ${r.tanpaKb.kosong} tanpa hasil, rata-rata ${r.tanpaKb.rataHasil.toFixed(1)} potongan/soal`);
}

console.log(`${SOAL_UKUR.length} pertanyaan, ${kb.length} potongan KB`);
cetak('— pencarian (tingkat A+B)', ringkas(hasil));
const lemah = (h: { jumlah: number; skorTertinggi: number }) => pencarianLemah(h, ambang);
const c = ukurCadangan(hasil, lemah);
console.log(`cadangan kata kunci (skor < ${ambang} atau < ${KB_POTONGAN_MIN} potongan): terpicu ${c.berharapan.terpicu}/${c.berharapan.n} soal berharapan (${c.berharapan.luputTerpicu} dari ${c.berharapan.luput} yang luput dari lima teratas), ${c.tanpaKb.terpicu}/${c.tanpaKb.n} soal tanpa jawaban di KB`);

let akhir = hasil;
if (argumen.includes('--cadangan')) {
  const terpicu = hasil.filter(h => lemah({ jumlah: h.urutan.length, skorTertinggi: h.urutan[0]?.skor ?? 0 }));
  // Cache: id → kata kunci ([] = penyedia menolak/bukan topik waris). Soal yang sudah ada di cache tak memanggil penyedia; bila semua terpicu
  // sudah ada, secret tak dibutuhkan sama sekali (varian dapat disapu offline).
  const kataKunci = new Map<string, string[]>(berkasCache && existsSync(berkasCache) ? Object.entries(JSON.parse(readFileSync(berkasCache, 'utf8')) as Record<string, string[]>) : []);
  const belum = terpicu.filter(h => !kataKunci.has(h.soal.id));
  if (belum.length && argumen.includes('--cache-saja')) belum.forEach(h => kataKunci.set(h.soal.id, []));   // cache lama tak menyimpan penolakan: anggap tanpa kata kunci
  else if (belum.length) {
    await import('../env');   // memuat scripts/.env hanya bila ada soal yang perlu penyedia
    const penyedia = bacaPenyedia(process.env.AMIN_PENYEDIA);
    if (!penyedia.ok) {
      console.error(`${penyedia.galat}\n--cadangan butuh secret AMIN_PENYEDIA, atau --cache yang memuat semua soal terpicu. Belum ada di cache (${belum.length}): ${belum.map(h => h.soal.id).join(', ')}\nUntuk cache lengkap bagi semua varian, jalankan sekali dengan --ambang 1000.`);
      process.exit(1);
    }
    for (const { soal } of belum) {
      const ai = await panggilPenyedia(penyedia.penyedia, susunPesanKataKunci(soal.pertanyaan), SUHU_KATA_KUNCI);
      kataKunci.set(soal.id, (ai.ok ? bacaKataKunci(ai.teks) : null) ?? []);
    }
  }
  if (berkasCache) writeFileSync(berkasCache, JSON.stringify(Object.fromEntries(kataKunci)));
  const gabungKueri = argumen.includes('--kueri-gabung');
  const ulang = cari(terpicu.flatMap(({ soal }) => kataKunci.get(soal.id)?.length ? [{ id: soal.id, teks: perluasPertanyaan(`${gabungKueri ? `${soal.pertanyaan} ` : ''}${kataKunci.get(soal.id)!.join(' ')}`), madzhab: madzhabSoal(soal) }] : []));
  akhir = hasil.map(h => ulang.has(h.soal.id) ? { soal: h.soal, urutan: gabungHasilCadangan(ulang.get(h.soal.id)!.filter(p => (p.skor ?? 0) >= minSkor), h.urutan, SUMBER_POTONGAN_MAKS, pertahankan) } : h);
  console.log(`\nkata kunci tersedia untuk ${terpicu.filter(h => kataKunci.get(h.soal.id)?.length).length} dari ${terpicu.length} soal terpicu`);
  cetak('— SESUDAH cadangan kata kunci (tingkat C, penyedia sungguhan)', ringkas(akhir));
}

if (argumen.includes('--rinci')) {
  console.log('\nButir yang luput dari lima teratas:');
  for (const h of akhir.filter(x => x.soal.harapan.length && !((peringkatPertama(x) ?? 99) <= 5))) {
    console.log(`- ${h.soal.id} (peringkat ${peringkatPertama(h) ?? '>10'}): ${h.soal.pertanyaan}\n    harapan ${h.soal.harapan.join(', ')}\n    dapat   ${h.urutan.slice(0, 5).map(p => p.id).join(', ') || '(kosong)'}`);
  }
}
const tujuan = argumen[argumen.indexOf('--json') + 1];
if (argumen.includes('--json') && tujuan) writeFileSync(tujuan, JSON.stringify({ ringkasan: ringkas(akhir), hasil: akhir.map(h => ({ id: h.soal.id, peringkat: peringkatPertama(h), urutan: h.urutan.map(p => ({ id: p.id, skor: p.skor })) })) }, null, 2) + '\n');
