import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { potongKb } from './potong';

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
  expect(hasil[0]).toMatchObject({ bab: '09', judul: '9.1 Ashl', isi: 'isi satu', refs: ['R09-1', 'R09-2'] });
  expect(hasil[1]).toMatchObject({ judul: '9.1 Ashl › Cara', refs: ['R09-3'] });
  expect(hasil[1]!.isi).toContain('## bukan judul');
});

test('judul kembar mendapat id unik', () => {
  const hasil = potongKb('04_x.md', '## A\nsatu\n## A\ndua\n');
  expect(hasil.map(p => p.id)).toEqual(['04/a', '04/a-2']);
});

test('KB nyata: tidak ada potongan kosong dan setiap kode [Rxx-y] di bab hukum muncul di refs minimal satu potongan', () => {
  const folder = join(import.meta.dirname, '../../docs/kb');
  const berkas = readdirSync(folder).filter(n => /^\d{2}[a-z]?_.*\.md$/.test(n) && !n.startsWith('17_'));
  const potongan = berkas.flatMap(n => potongKb(n, readFileSync(join(folder, n), 'utf8')));
  expect(potongan.every(p => p.isi.trim() && p.judul)).toBe(true);
  expect(new Set(potongan.map(p => p.id)).size).toBe(potongan.length);

  const dalamRefs = new Set(potongan.flatMap(p => p.refs));
  const dalamKurung = berkas.flatMap(n => readFileSync(join(folder, n), 'utf8').match(/\[(R\d{2}-\d+)\]/g) ?? []).map(k => k.slice(1, -1));
  expect([...new Set(dalamKurung)].filter(k => !dalamRefs.has(k))).toEqual([]);
});
