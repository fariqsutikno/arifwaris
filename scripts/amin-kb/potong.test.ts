import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { idKedaluwarsa } from './isi';
import { pilihBerkasKb, potongKb, type PotonganKb } from './potong';

const CONTOH = `---
bab: 09
---
# 09. Judul

## 9.1 Ashl [R09-1] [R09-2]
isi satu

### Cara
isi dua R09-3
\`\`\`
## bukan judul
\`\`\`

## Dasar dan Rujukan Bab Ini
| R09-1 | klaim |

## 9.2 Lain
`;

test('potong per ## dan ###, judul tanpa kode, refs dari judul dan isi, bagian rujukan dan potongan kosong dibuang', () => {
  const hasil = potongKb('09_hisab.md', CONTOH);
  expect(hasil.map(p => p.id)).toEqual(['09/9-1-ashl', '09/9-1-ashl-cara']);
  expect(hasil[0]).toMatchObject({ bab: '09', judul: '9.1 Ashl', isi: 'isi satu', refs: ['R09-1', 'R09-2'], madzhab: 'SYF' });
  expect(hasil[1]).toMatchObject({ judul: '9.1 Ashl › Cara', refs: ['R09-3'] });
  expect(hasil[1]!.isi).toContain('## bukan judul');
});

test('judul kembar mendapat id unik', () => {
  const hasil = potongKb('04_x.md', '## A\nsatu\n## A\ndua\n');
  expect(hasil.map(p => p.id)).toEqual(['04/a', '04/a-2']);
});

const KB_NYATA = () => {
  const folder = join(import.meta.dirname, '../../docs/kb');
  const berkas = pilihBerkasKb(readdirSync(folder));
  const perBerkas = new Map(berkas.map(n => [n, potongKb(n, readFileSync(join(folder, n), 'utf8'))]));
  return { berkas, perBerkas, semua: [...perBerkas.values()].flat(), folder };
};

test('pilihBerkasKb: hanya bab hukum, tanpa 17 dan berkas instruksi', () => {
  expect(pilihBerkasKb(['SYSTEM_PROMPT.md', '17_daftar_rujukan.md', '09_hisab.md', '13a_haml.md', '00_indeks.md', 'x.md'])).toEqual(['00_indeks.md', '09_hisab.md', '13a_haml.md']);
});

test('teks sebelum ## pertama memakai judul H1 dan ### di bawah H1 mewarisi judul itu; tabel panjang dipecah dengan header diulang', () => {
  const baris = Array.from({ length: 40 }, (_, i) => `| istilah${i} | ${'makna '.repeat(15)} |`).join('\n');
  const hasil = potongKb('15_glosarium.md', `# 15. Glosarium\n\ncatatan\n\n| Istilah | Makna |\n|---|---|\n${baris}\n`);
  expect(hasil.length).toBeGreaterThan(2);
  expect(hasil.every(p => p.isi.length <= 2600 && p.isi.includes('| Istilah | Makna |'))).toBe(true);
  expect(hasil[0]!.judul).toBe('15. Glosarium (bagian 1)');
  expect(new Set(hasil.map(p => p.id)).size).toBe(hasil.length);
  const uji = potongKb('16_kasus_uji.md', '# 16. Kasus Uji\n\n### Munasakhat (Bab 12)\nisi\n');
  expect(uji[0]).toMatchObject({ judul: '16. Kasus Uji › Munasakhat (Bab 12)' });
});

test('madzhab: judul [SYF] (juga bersama [HNB], 13a.7) = dasar; judul overlay = overlay; tabel Nukilan dipecah per baris madzhab', () => {
  const kb = `## 13a.7 Contoh (mode [HNB]; baris [SYF] turunan)\nisi\n\n## 14.11 Metode Qarabah, khusus [HNF]\nisi\n\n## 9.1 Biasa\nisi\n\n## Nukilan Lintas-Madzhab\nPengantar\n\n| Token | Madzhab | Sumber |\n|---|---|---|\n| R09-1 | [HNB] | Mughni |\n| R09-2 | [HNF] | Mabsuth |\n| R09-3 | [HNB] | Mughni 2 |\n`;
  const hasil = potongKb('13a_haml.md', kb);
  const menurutJudul = (j: string) => hasil.filter(p => p.judul.startsWith(j));
  expect(menurutJudul('13a.7').map(p => p.madzhab)).toEqual(['SYF']);
  expect(menurutJudul('14.11').map(p => p.madzhab)).toEqual(['HNF']);
  expect(menurutJudul('9.1').map(p => p.madzhab)).toEqual(['SYF']);
  const nukilan = menurutJudul('Nukilan');
  expect(nukilan.map(p => p.madzhab)).toEqual(['HNB', 'HNF']);
  expect(nukilan[0]!.isi).toContain('Mughni 2');
  expect(nukilan[0]!.isi).not.toContain('Mabsuth');
  expect(nukilan[0]!.refs).toEqual(['R09-1', 'R09-3']);
});

test('tabel matriks berkolom [SYF]/[HNB]/[HNF] dipecah per kolom madzhab: potongan [HNB] tidak memuat isi kolom lain', () => {
  const kb = `## 18.2 Matriks\n\n| Kode | Titik | [SYF] | [HNB] | [HNF] | Bab |\n|---|---|---|---|---|---|\n| K01-1 | Wasiat | teks-syf | teks-hnb | teks-hnf | 01 |\n`;
  const hasil = potongKb('18_matriks.md', kb);
  expect(hasil.map(p => p.madzhab)).toEqual(['SYF', 'HNB', 'HNF']);
  const hnb = hasil.find(p => p.madzhab === 'HNB')!;
  expect(hnb.isi).toContain('teks-hnb');
  expect(hnb.isi).not.toMatch(/teks-syf|teks-hnf/);
  expect(hasil.find(p => p.madzhab === 'SYF')!.isi).not.toMatch(/teks-hnb|teks-hnf/);
});

test('KB nyata: tiap berkas bab hukum menghasilkan ≥1 potongan, tak ada potongan kosong, id unik, madzhab sah', () => {
  const { berkas, perBerkas, semua } = KB_NYATA();
  expect(berkas.filter(n => perBerkas.get(n)!.length === 0)).toEqual([]);
  expect(semua.every(p => p.isi.trim() && p.judul)).toBe(true);
  expect(new Set(semua.map(p => p.id)).size).toBe(semua.length);
  expect(semua.every(p => ['SYF', 'HNB', 'HNF', 'MLK'].includes(p.madzhab))).toBe(true);
});

test('KB nyata: bab 15 (glosarium) dan 16 (kasus uji) tidak hilang; potongan [SYF] tidak memuat tabel nukilan atau kolom overlay', () => {
  const { perBerkas, folder } = KB_NYATA();
  const panjang = (nama: string) => perBerkas.get(nama)!.reduce((jumlah, p) => jumlah + p.isi.length, 0);
  const asal = (nama: string) => readFileSync(join(folder, nama), 'utf8').length;
  expect(panjang('15_glosarium.md')).toBeGreaterThan(asal('15_glosarium.md') * 0.8);
  expect(panjang('16_kasus_uji.md')).toBeGreaterThan(asal('16_kasus_uji.md') * 0.5);
  const dasar18 = perBerkas.get('18_matriks_khilaf.md')!.filter(p => p.madzhab === 'SYF').map(p => p.isi).join('\n');
  expect(dasar18).not.toMatch(/Mughni|Mabsuth|Mudawwanah/);
  const nukilanSyf = [...perBerkas.values()].flat().filter(p => p.madzhab === 'SYF' && /^Nukilan Lintas-Madzhab/.test(p.judul));
  expect(nukilanSyf.every(p => !/\| \[(HNB|HNF|MLK)\] \|/.test(p.isi))).toBe(true);
});

test('KB nyata: setiap kode [Rxx-y] di bab hukum muncul di refs minimal satu potongan', () => {
  const { berkas, semua, folder } = KB_NYATA();
  const dalamRefs = new Set(semua.flatMap(p => p.refs));
  const dalamKurung = berkas.flatMap(n => readFileSync(join(folder, n), 'utf8').match(/\[(R\d{2}-\d+)\]/g) ?? []).map(k => k.slice(1, -1));
  expect([...new Set(dalamKurung)].filter(k => !dalamRefs.has(k))).toEqual([]);
});

test('idKedaluwarsa: id di database yang tak ada lagi di potongan baru', () => {
  const baru = [{ id: 'a' }, { id: 'b' }] as PotonganKb[];
  expect(idKedaluwarsa(['a', 'c', 'd'], baru)).toEqual(['c', 'd']);
});

const SINGGUNG_OVERLAY = /\[(HNB|HNF|MLK)\]|Hanbali|Hanabilah|Hanafi|Maliki|Malikiyyah/i;
const TANDA_DASAR = /\[SYF\]|Syafi['’]?i|\bdefault\b|jumhur/i;

test('khilaf inline: butir yang hanya menyebut madzhab lain pindah ke overlay; butir campuran tetap di dasar', () => {
  const md = `## 5.1 Contoh\nisi dasar\n\n> - **[SYF]** dan Maliki (default): nenek dekat menghijab\n> - **[HNB]**: nenek jauh tetap dapat\n> - Hanafi: sama dengan Hanbali\n`;
  const hasil = potongKb('05_x.md', md);
  const dasar = hasil.filter(p => p.madzhab === 'SYF');
  expect(dasar).toHaveLength(1);
  expect(dasar[0]!.isi).toContain('nenek dekat menghijab');
  expect(dasar[0]!.isi).not.toContain('nenek jauh tetap dapat');
  expect(hasil.find(p => p.madzhab === 'HNB')!.isi).toContain('nenek jauh tetap dapat');
  expect(hasil.find(p => p.madzhab === 'HNB')!.isi).toContain('Hanafi: sama');
  expect(hasil.find(p => p.madzhab === 'HNF')!.isi).toContain('Hanafi: sama');
});

test('khilaf inline: baris tabel overlay pindah dengan kepala tabelnya', () => {
  const md = `## 16.1 Kasus\n| # | Ket |\n|---|---|\n| A1 | kasus [SYF] biasa |\n| A2 | kasus [HNB] saja |\n`;
  const hasil = potongKb('16_x.md', md);
  expect(hasil.find(p => p.madzhab === 'SYF')!.isi).toBe('| # | Ket |\n|---|---|\n| A1 | kasus [SYF] biasa |');
  expect(hasil.find(p => p.madzhab === 'HNB')!.isi).toBe('| # | Ket |\n|---|---|\n| A2 | kasus [HNB] saja |');
});

test('KB nyata: tak ada butir di potongan [SYF] yang menyebut madzhab lain tanpa penanda posisi [SYF]/Syafi\'i/default/jumhur', () => {
  const { semua } = KB_NYATA();
  const sisa = semua.filter(p => p.madzhab === 'SYF').flatMap(p =>
    p.isi.split(/\n(?=\s*(?:>\s*)?(?:[-*]|\d+\.)\s)|\n\n/).filter(butir => SINGGUNG_OVERLAY.test(butir) && !TANDA_DASAR.test(butir)).map(butir => `${p.id}: ${butir.slice(0, 80)}`));
  expect(sisa).toEqual([]);
});
