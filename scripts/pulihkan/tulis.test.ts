// scripts/pulihkan/tulis.test.ts
import { expect, test } from 'vitest';
import { RUJUKAN } from '@waris/content';
import { buatMemori } from '@waris/data';
import snapshot from '../../apps/web/src/snapshot.json';
import { pulihkanDariSnapshot, type BarisSnapshot, type DiksiSnapshot } from './tulis';

const ADMIN = { userId: 'admin', email: 'admin@lokal' };
const data = snapshot as unknown as { konten: BarisSnapshot[]; diksi: DiksiSnapshot[] };
// Soal kuis wajib review keilmuan dua tahap, jadi tidak dipulihkan skrip.
const kontenPulih = data.konten.filter(b => b.jenis !== 'soal_kuis');

test('seluruh snapshot pulih ke repo kosong, lalu jalan kedua tidak menulis apa pun', async () => {
  const repo = buatMemori({ refs: RUJUKAN.map(r => r.kode), sesi: ADMIN, peran: { admin: 'admin' } });
  const total = kontenPulih.length + data.diksi.length;
  const kuis = data.konten.length - kontenPulih.length;
  expect(kuis).toBeGreaterThan(0);
  expect(await pulihkanDariSnapshot(repo, data)).toEqual({ dibuat: total, dilewati: kuis });
  const terbit = await repo.konten.bacaTerbit();
  expect(terbit.map(b => `${b.jenis}/${b.slug}`).sort()).toEqual(kontenPulih.map(b => `${b.jenis}/${b.slug}`).sort());
  expect((await repo.diksi.bacaTerbit())).toHaveLength(data.diksi.length);
  expect(await pulihkanDariSnapshot(repo, data)).toEqual({ dibuat: 0, dilewati: total + kuis });
});

test('entri tanpa revisi dari jalan yang gagal dipakai ulang', async () => {
  const repo = buatMemori({ refs: RUJUKAN.map(r => r.kode), sesi: ADMIN, peran: { admin: 'admin' } });
  const [pertama] = data.konten;
  await repo.editorial.buatEntri(pertama!.jenis as never, pertama!.slug, pertama!.urutan);
  await pulihkanDariSnapshot(repo, { konten: [pertama!], diksi: [] });
  expect(await repo.konten.daftarEntri()).toHaveLength(1);
  expect(await repo.konten.bacaTerbit()).toHaveLength(1);
});

test('kunci diksi tanpa teks terbit dari jalan yang terputus dipakai ulang', async () => {
  const repo = buatMemori({ refs: RUJUKAN.map(r => r.kode), sesi: ADMIN, peran: { admin: 'admin' } });
  const [pertama] = data.diksi;
  await repo.diksi.buatKunci(pertama!.kunci, pertama!.halaman);
  await pulihkanDariSnapshot(repo, { konten: [], diksi: [pertama!] });
  expect(await repo.diksi.bacaTerbit()).toHaveLength(1);
});
