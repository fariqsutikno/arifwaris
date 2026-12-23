// `pnpm amin:pertanyaan-contoh [--palsu] [--maks <n>] [--ulang] [--awalan <id>]`: melengkapi scripts/amin-kb/pertanyaan-contoh.json
// untuk potongan KB yang belum punya pertanyaan contoh (atau usang karena potongan berubah). Penyedia = secret AMIN_PENYEDIA
// (shell atau scripts/.env, diisi pemilik); TANPA secret skrip berhenti dengan pesan, bukan menebak. `--palsu` memakai penyedia
// palsu tanpa jaringan (entri bertanda "palsu", tidak ikut diindeks). Hasil ditinjau di repo; ditinjau=true diisi manusia.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { panggilPenyedia } from '../../supabase/functions/amin/penyedia.ts';
import { bacaPenyedia, SUHU_AI } from '../../supabase/functions/amin/logika.ts';
import { bacaBerkasContoh, bacaPotonganKb } from './muat';
import { BERKAS_CONTOH, butuhContoh, lengkapiContoh, tanyaPalsu, type Tanya } from './pertanyaan-contoh';

const MAKS_BAWAAN = 25;   // batas panggilan per jalankan: biaya terkendali; ulangi perintah untuk melanjutkan
const argumen = process.argv.slice(2);
const nilai = (bendera: string) => (argumen.includes(bendera) ? argumen[argumen.indexOf(bendera) + 1] : undefined);
const palsu = argumen.includes('--palsu');
const maks = Number(nilai('--maks') ?? MAKS_BAWAAN);
const awalanId = nilai('--awalan');
if (!Number.isInteger(maks) || maks < 1) throw new Error('--maks harus bilangan bulat positif');

async function pilihTanya(): Promise<Tanya> {
  if (palsu) return tanyaPalsu;
  await import('../env');   // memuat scripts/.env hanya untuk mode penyedia asli
  const baca = bacaPenyedia(process.env.AMIN_PENYEDIA);
  if (!baca.ok) {
    console.error(`${baca.galat}\nIsi secret AMIN_PENYEDIA di shell atau scripts/.env (bentuk: supabase/functions/amin/.env.example), atau coba --palsu.`);
    process.exit(1);
  }
  const model = baca.penyedia.map(p => p.model).join('+');
  return async pesan => {
    const hasil = await panggilPenyedia(baca.penyedia, pesan, SUHU_AI);
    return hasil.ok ? { ok: true, teks: hasil.teks, model } : { ok: false };
  };
}

const { potongan } = bacaPotonganKb();
const berkas = bacaBerkasContoh();
const opsi = { palsu, maks, ulang: argumen.includes('--ulang'), ...(awalanId ? { awalanId } : {}) };
const butuh = butuhContoh(potongan, berkas, opsi);
console.log(`${butuh.length} potongan perlu pertanyaan contoh; memproses paling banyak ${maks}${palsu ? ' (PALSU)' : ''}`);
if (!butuh.length) process.exit(0);

const { berkas: baru, gagal } = await lengkapiContoh(potongan, berkas, await pilihTanya(), opsi);
writeFileSync(BERKAS_CONTOH, JSON.stringify(baru, null, 2) + '\n');
console.log(`${Math.min(butuh.length, maks) - gagal.length} entri ditulis ke ${fileURLToPath(BERKAS_CONTOH)}${gagal.length ? `; gagal: ${gagal.join(', ')}` : ''}`);
