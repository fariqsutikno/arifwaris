// scripts/impor-soal-ujian.ts — `pnpm soal-ujian:impor [folder]` (bawaan .ujian)
// Memeriksa modul-*.md lewat soal-ujian-periksa.ts, lalu menulis <folder>/impor.sql. Berkas soal dan SQL-nya memuat kunci:
// jangan di-commit (repo publik). Galat → kode keluar 1, SQL tidak ditulis.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { periksaSoalUjian } from './soal-ujian-periksa';

const folder = process.argv.slice(2).find(isi => isi !== '--') ?? '.ujian';
const berkas = readdirSync(folder).filter(nama => /^modul-.*\.md$/.test(nama)).sort()
  .map(nama => ({ nama, teks: readFileSync(join(folder, nama), 'utf8') }));
const modulPelajaran = new Map(readdirSync('konten/materi', { recursive: true, encoding: 'utf8' })
  .flatMap(jalur => { const modul = /^modul-(\d{2})\/[^/]*-[^/]*\.md$/.exec(jalur)?.[1]; return modul ? [[basename(jalur, '.md'), Number(modul)] as const] : []; }));

const { galat, jumlah, sql } = periksaSoalUjian(berkas, modulPelajaran);
if (galat.length) {
  console.error(`${galat.join('\n')}\n\n${galat.length} galat; impor.sql tidak ditulis`);
  process.exit(1);
}
writeFileSync(join(folder, 'impor.sql'), sql);
console.log(`${berkas.length} berkas, ${jumlah} soal → ${join(folder, 'impor.sql')}`);
