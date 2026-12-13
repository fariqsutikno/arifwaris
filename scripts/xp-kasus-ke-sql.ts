// Mengubah packages/latihan/src/__tests__/xp-kasus.json menjadi dua uji pgTAP dari data yang sama:
//   22_xp_kasus.test.sql             XP tiap kasus (`xp_soal_baru`)
//   37_hasil_soal_xp_kasus.test.sql  predikat tiap kasus (`hasil_soal`, spec latihan per bab 2.3), supaya XP dan predikat tidak menyimpang diam-diam
// `pnpm db:xp-kasus`. Berkas SQL dibuat ulang tiap kali; jangan disunting tangan.
import { readFileSync, writeFileSync } from 'node:fs';

interface Kejadian { aksi: string; mode: string; benar?: boolean; kolomBenar?: number; kolomTotal?: number }
interface Kasus { nama: string; bobot: number; xp: number; predikat: 'mandiri' | 'petunjuk' | 'dibuka' | null; kejadian: Kejadian[] }
const kasus: Kasus[] = JSON.parse(readFileSync('packages/latihan/src/__tests__/xp-kasus.json', 'utf8'));
const snake = (aksi: string) => aksi.replace(/[A-Z]/g, huruf => `_${huruf.toLowerCase()}`);
const uuid = (awalan: number, nomor: number) => `'00000000-0000-0000-${String(awalan).padStart(4, '0')}-${String(nomor).padStart(12, '0')}'`;
const kutip = (teks: string) => teks.replace(/'/g, "''");
const USER = "'00000000-0000-0000-0000-0000000000e1'";

/** Data semua kasus, disusul satu pernyataan uji per kasus (`periksa`). */
function bangun(periksa: (k: Kasus, nomor: number) => string): string[] {
  const baris: string[] = [];
  kasus.forEach((k, i) => {
    const entri = uuid(1, i + 1), revisi = uuid(2, i + 1);
    baris.push(`insert into entri_konten (id, jenis, slug) values (${entri}, 'soal_hitung', 'X-${i + 1}');`);
    baris.push(`insert into revisi (id, entri_id, isi, refs, dibuat_oleh) values (${revisi}, ${entri}, '{"bobotXp": ${k.bobot}}', '{R01-1}', ${USER});`);
    k.kejadian.forEach((e, j) => {
      const total = e.kolomTotal;
      const hasil = total === undefined ? 'null'
        : `'${JSON.stringify(Array.from({ length: total }, (_, n) => ({ status: n < (e.kolomBenar ?? 0) ? 'benar' : 'salah' })))}'::jsonb`;
      const benarSemua = total === undefined ? (e.benar === undefined ? 'null' : String(e.benar)) : String(e.kolomBenar === total);
      const bantuan = e.aksi === 'petunjuk' ? `'{"idKolom":"bagian","tingkat":1}'::jsonb` : e.aksi === 'bukaKolom' ? `'{"idKolom":"bagian"}'::jsonb` : 'null';
      baris.push(`insert into percobaan_soal (id, user_id, id_sesi_soal, soal_id, revisi_soal, jenis_soal, mode, aksi, hasil_kolom, benar_semua, diterima_pada, versi, bantuan)
  values (${uuid(3, i * 100 + j + 1)}, ${USER}, ${uuid(4, i * 100 + (e.mode === 'ujian' && e.aksi === 'kirim' ? j + 1 : 0) + 1)}, 'X-${i + 1}', ${revisi}, 'biasa', '${e.mode}', '${snake(e.aksi)}', ${hasil}, ${benarSemua}, timestamptz '2026-11-01 10:00+00' + interval '${j + 1} minute', '{}', ${bantuan});`);
    });
    baris.push(periksa(k, i + 1));
  });
  return baris;
}

const tulis = (berkas: string, judul: string, baris: string[]) => writeFileSync(`supabase/tests/database/${berkas}`, `-- supabase/tests/database/${berkas}
-- DIBUAT OTOMATIS dari packages/latihan/src/__tests__/xp-kasus.json oleh scripts/xp-kasus-ke-sql.ts (pnpm db:xp-kasus).
-- ${judul}
begin;
select plan(${kasus.length});
insert into auth.users (id, email) values (${USER}, 'xp@tes.local');
${baris.join('\n')}
select * from finish();
rollback;
`);

tulis('22_xp_kasus.test.sql', 'XP per kasus lewat xp_soal_baru.', bangun((k, nomor) =>
  `select is(coalesce((select sum(xp) from xp_soal_baru(${USER}) where soal_id = 'X-${nomor}'), 0)::int, ${k.xp}, '${kutip(k.nama)}');`));

// Tepat satu baris per soal; predikat null = belum selesai (hanya buka, atau Ujian parsial tanpa benar).
tulis('37_hasil_soal_xp_kasus.test.sql', 'Predikat per kasus lewat hasil_soal; harus sejalan dengan aturan XP (spec latihan per bab 2.3).', bangun((k, nomor) =>
  `select is((select count(*)::int from hasil_soal(${USER}) where soal_id = 'X-${nomor}' and predikat is not distinct from ${k.predikat === null ? 'null::text' : `'${k.predikat}'`}), 1, '${kutip(k.nama)}: ${k.predikat ?? 'belum selesai'}');`));
