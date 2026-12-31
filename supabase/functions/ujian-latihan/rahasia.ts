// Sesi rahasia (spec 2026-12-31 soal-ujian-rahasia): satu-satunya berkas yang membaca isi soal_ujian. Menerima sesi, menyerahkan
// soal tanpa kunci (urutan pilihan diacak per sesi) atau nilai per soal yang hanya disimpan di server.
// Isi soal tidak boleh masuk log atau pesan galat.
import { bacaIsi, kodePilihan, nilaiKuis } from '../catat-percobaan/penilai.js';
import { idTetap, type SoalSesi } from './logika.ts';

// deno-lint-ignore no-explicit-any
type KlienServis = any;

async function muatSoalUjian(servis: KlienServis, soal: SoalSesi[]) {
  const { data, error } = await servis.from('soal_ujian').select('kode, isi').in('kode', soal.map(butir => butir.kode));
  if (error) throw new Error(error.message);
  return new Map((data as Array<{ kode: string; isi: unknown }>).flatMap(baris => {
    const isi = bacaIsi('soal_kuis', baris.isi);
    return isi.ok ? [[baris.kode, isi.isi] as const] : [];
  }));
}

/** Melengkapi balasan `keadaan_sesi_ujian`: sesi rahasia yang masih terbuka diberi `soalTampil`. */
// deno-lint-ignore no-explicit-any
export async function susunBalasan(servis: KlienServis, balasan: any): Promise<unknown> {
  const sesi = balasan.sesi;
  if (!sesi?.rahasia) return balasan;
  return { ...balasan, sesi: { ...sesi, hasil: null, soalTampil: sesi.selesaiPada ? null : await susunSoalTampil(servis, sesi.id, sesi.soal) } };
}

async function susunSoalTampil(servis: KlienServis, idSesi: string, soal: SoalSesi[]) {
  const isi = await muatSoalUjian(servis, soal);
  return Promise.all(soal.filter(butir => isi.has(butir.kode)).map(async ({ kode }) => {
    const { pertanyaan, pilihan } = isi.get(kode)!;
    const diacak = await Promise.all(pilihan.map(async potongan => {
      const kodeNya = kodePilihan(potongan);
      return { urutan: await idTetap(idSesi, kode, kodeNya), kode: kodeNya, isi: potongan };
    }));
    diacak.sort((a, b) => a.urutan.localeCompare(b.urutan));
    return { kode, pertanyaan, pilihan: diacak.map(butir => ({ kode: butir.kode, isi: butir.isi })) };
  }));
}

export async function nilaiRahasia(servis: KlienServis, soal: SoalSesi[], jawaban: Record<string, unknown>) {
  const isi = await muatSoalUjian(servis, soal);
  return Object.fromEntries(soal.map(({ kode }) => {
    const butir = isi.get(kode);
    const pilihan = jawaban[kode];
    const benar = !!butir && typeof pilihan === 'string' && nilaiKuis(butir, pilihan)?.benar === true;
    return [kode, { benarSemua: benar, benar: benar ? 1 : 0, total: 1 }];
  }));
}
