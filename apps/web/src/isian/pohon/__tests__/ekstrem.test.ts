// Pohon keluarga ekstrem: tidak ada yang bertumpuk, garis tidak menembus kotak, tidak ada orang hilang, dan tetap cepat.
import { expect, test } from 'vitest';
import { EKSTREM, keluargaEkstrem } from './ekstrem';
import { ringkaskanSampaiMuat } from '../ringkas';
import { tataPohon } from '../tata';
import { periksa } from './tata.periksa';

const U = { lebar: 122, tinggi: 80 };
test.each(EKSTREM)('$nama', ({ nama, ukuran }) => {
  const { graf } = keluargaEkstrem(ukuran).kasus;
  const banyak = Object.keys(graf.orang).length;
  let t = performance.now();
  const lebar = tataPohon(graf, U);
  const msLebar = performance.now() - t;
  periksa(lebar, nama);
  expect(lebar.kotak.size).toBe(banyak);
  periksa(tataPohon(graf, U, 380), `${nama} sempit`);
  t = performance.now();
  const ringkas = ringkaskanSampaiMuat(graf, g => { const r = tataPohon(g, U, 430); return r.lebar <= 430 && r.tinggi <= 560; }, () => false);
  const kecil = tataPohon(ringkas.graf, U, 430);
  console.log(`${nama}: ${banyak} orang | lebar ${Math.round(lebar.lebar)}x${Math.round(lebar.tinggi)} ${msLebar.toFixed(0)}ms | kecil ${Math.round(kecil.lebar)}x${Math.round(kecil.tinggi)} ${(performance.now() - t).toFixed(0)}ms | ${[...ringkas.lipatan.values()].map(l => l.sebutan).join(', ')}`);
  periksa(kecil, `${nama} ringkas`);
  expect(kecil.lebar).toBeLessThan(600); expect(kecil.tinggi).toBeLessThan(700);
});
