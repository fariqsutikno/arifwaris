import { expect, test } from 'vitest';
import { PANDUAN_JENIS, PANDUAN_UMUM, bacaRingkasanPortal } from '../editor/panduan';

test('panduan portal dibaca dari docs/panduan-tim-keilmuan.md', () => {
  expect(PANDUAN_UMUM.length).toBeGreaterThan(0);
  expect(PANDUAN_JENIS.materi?.some(butir => butir.includes('300–700 kata'))).toBe(true);
  expect(PANDUAN_JENIS.faq).toHaveLength(2);
});

test('bacaRingkasanPortal hanya membaca butir setelah bagian 17', () => {
  const md = '## 1. Aturan\n- bukan ini\n## 17. Ringkasan\n### umum\n- satu\n- dua\n### faq\n- tiga';
  expect(bacaRingkasanPortal(md)).toEqual({ umum: ['satu', 'dua'], faq: ['tiga'] });
});
