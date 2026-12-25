// Waktu menyusun ulang daftar pertanyaan sesudah satu jawaban pada keluarga besar. Hanya jalan dengan `UKUR=1`, supaya
// mesin CI yang lambat tidak menggagalkan uji.
import { expect, test } from 'vitest';
import { keadaanTerpilih } from '../../keadaanBaris';
import { aturKeadaan } from '../perubahan';
import { daftarKartu } from '../pertanyaan';
import { EKSTREM, keluargaEkstrem } from '../pohon/__tests__/ekstrem';
import { lengkapi, semua } from './keluargaUji';

const ULANGAN = 5;
const BATAS_MS: Record<string, number> = { 'Besar tapi wajar': 150, 'Dua istri, tiga generasi': 500, 'Empat istri, ayah menikah lagi': 500 };

test.runIf(process.env['UKUR']).each(Object.entries(BATAS_MS))('%s: median daftarKartu di bawah %i ms', (nama, batas) => {
  // Semua pertanyaan sudah terjawab, supaya saudara, kerabat jauh, kehamilan, dan penyebab wafat ikut diuji ke engine.
  const kasus = lengkapi(keluargaEkstrem(EKSTREM.find(satu => satu.nama === nama)!.ukuran).kasus);
  const calon = semua(kasus).flatMap(p => p.orang.filter(id => keadaanTerpilih(kasus, id) === 'hidup').map(id => ({ p, id })));
  // Tiap ulangan menjawab orang yang berbeda, supaya tidak ada yang terbaca dari simpanan ulangan sebelumnya.
  const lama = Array.from({ length: ULANGAN }, (_, i) => {
    const { p, id } = calon[Math.floor((i * calon.length) / ULANGAN)]!;
    const sesudah = aturKeadaan(kasus, p, id, 'wafat');
    const mulai = performance.now();
    daftarKartu(sesudah);
    return performance.now() - mulai;
  }).sort((a, b) => a - b);
  const median = lama[Math.floor(ULANGAN / 2)]!;
  console.log(`${nama}: ${Object.keys(kasus.graf.orang).length} orang, median ${median.toFixed(0)} ms (${lama.map(n => n.toFixed(0)).join(', ')})`);
  expect(median).toBeLessThan(batas);
}, 120_000);
