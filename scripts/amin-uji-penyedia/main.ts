// `pnpm amin:uji-penyedia [--palsu] [--keluar <berkas.md>]`: menjalankan 30 pertanyaan tetap ke tiap penyedia di secret
// AMIN_PENYEDIA (di shell atau scripts/.env, diisi pemilik) lewat logika.ts, lalu menulis docs/design/hasil-uji-penyedia-<tanggal>.md.
// Tanpa secret: keluar dengan pesan jelas. `--palsu`: penyedia palsu, tanpa secret dan tanpa jaringan; laporan bertanda DATA PALSU.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RUJUKAN } from '@waris/content';
import { pilihBerkasKb, potongKb } from '../amin-kb/potong';
import { PERTANYAAN_UJI } from './pertanyaan';
import { tanyaPalsu } from './palsu';
import { bacaPenyedia, jalankanSatu, susunLaporan, type Bahan, type Panggilan, type Tanya } from './uji';
import type { Penyedia } from '../../supabase/functions/amin/logika';

const AKAR = join(import.meta.dirname, '../..');
const BATAS_WAKTU_MS = 30_000;
const TOKEN_KELUAR_MAKS = 800;   // sama dengan TOKEN_KELUAR_MAKS di supabase/functions/amin/penyedia.ts (F3)

const argumen = process.argv.slice(2);
const palsu = argumen.includes('--palsu');
const WIB_MS = 7 * 3_600_000;
const tanggal = new Date(Date.now() + WIB_MS).toISOString().slice(0, 10);
const urutKeluar = argumen.indexOf('--keluar');
const berkasKeluar = urutKeluar >= 0 ? argumen[urutKeluar + 1] : join(AKAR, `docs/design/hasil-uji-penyedia-${tanggal}${palsu ? '-palsu' : ''}.md`);
if (!berkasKeluar) throw new Error('--keluar butuh nama berkas');

function muatBahan(): Bahan {
  const folder = join(AKAR, 'docs/kb');
  const potongan = pilihBerkasKb(readdirSync(folder)).flatMap(nama => potongKb(nama, readFileSync(join(folder, nama), 'utf8')));
  const entri = RUJUKAN.filter(r => r.status === 'terverifikasi').map(r => ({ kode: r.kode, klaim: r.klaim, ...(r.kutipan ? { kutipan: r.kutipan } : {}), sumber: r.sumber }));
  const panduan = (JSON.parse(readFileSync(join(AKAR, 'konten/panduan-fitur.json'), 'utf8')) as { entri: { judul: string; isi: string }[] }).entri;
  return { potongan, entri, panduan };
}

// Hanya status HTTP yang dilaporkan bila gagal: tubuh respons dan kunci tidak pernah dicatat.
function tanyaKePenyedia({ url, kunci, model }: Penyedia): Tanya {
  return async (pesan, suhu): Promise<Panggilan> => {
    const mulai = performance.now();
    const selesai = () => Math.round(performance.now() - mulai);
    try {
      const respons = await fetch(`${url}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${kunci}` },
        body: JSON.stringify({ model, messages: pesan, temperature: suhu, max_tokens: TOKEN_KELUAR_MAKS, response_format: { type: 'json_object' } }),
        signal: AbortSignal.timeout(BATAS_WAKTU_MS),
      });
      if (!respons.ok) return { ok: false, ms: selesai(), alasan: `HTTP ${respons.status}` };
      const json = await respons.json().catch(() => null) as { choices?: { message?: { content?: unknown } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } } | null;
      const teks = json?.choices?.[0]?.message?.content;
      if (typeof teks !== 'string' || !teks.trim()) return { ok: false, ms: selesai(), alasan: 'respons kosong' };
      return { ok: true, teks, masuk: json?.usage?.prompt_tokens ?? null, keluar: json?.usage?.completion_tokens ?? null, ms: selesai() };
    } catch {
      return { ok: false, ms: selesai(), alasan: 'tak terjangkau atau kehabisan waktu' };
    }
  };
}

async function bacaDaftarPenyedia(): Promise<Penyedia[]> {
  await import('../env');   // memuat scripts/.env bila ada; variabel di shell tetap menang
  const mentah = process.env.AMIN_PENYEDIA;
  if (!mentah) {
    console.error('AMIN_PENYEDIA belum diisi. Isi di shell atau scripts/.env (bentuk: supabase/functions/amin/.env.example), atau coba `--palsu`.');
    process.exit(1);
  }
  const baca = bacaPenyedia(mentah);
  if (!baca.ok) { console.error(baca.galat); process.exit(1); }
  return baca.penyedia;
}

const bahan = muatBahan();
const daftar: { host: string; model: string; tanya: Tanya; kunci: string }[] = palsu
  ? ['palsu-a', 'palsu-b'].map(model => ({ host: 'palsu.invalid', model, tanya: tanyaPalsu, kunci: '' }))
  : (await bacaDaftarPenyedia()).map(p => ({ host: new URL(p.url).hostname, model: p.model, tanya: tanyaKePenyedia(p), kunci: p.kunci }));

const penyedia = [];
for (const { host, model, tanya } of daftar) {
  const hasil = [];
  for (const soal of PERTANYAAN_UJI) {
    const satu = await jalankanSatu(soal, bahan, tanya);
    console.log(`${model} ${soal.id}: ${satu.status}${satu.diulang ? ' (diulang)' : ''}`);
    hasil.push(satu);
  }
  penyedia.push({ host, model, hasil });
}

writeFileSync(berkasKeluar, susunLaporan({ tanggal, palsu, penyedia, rahasia: daftar.map(d => d.kunci) }, PERTANYAAN_UJI));
console.log(`laporan: ${berkasKeluar}`);
