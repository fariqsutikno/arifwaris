// Pohon keluarga ekstrem: tidak ada yang bertumpuk, garis tidak menembus kotak, tidak ada orang hilang, dan tetap cepat.
import { expect, test } from 'vitest';
import type { GrafKeluarga } from '@waris/engine';
import { EKSTREM, keluargaEkstrem } from './ekstrem';
import { ringkaskanSampaiMuat } from '../ringkas';
import { adalahLipatan, lipatYangWafat, tataPohon } from '../tata';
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

/** Setiap orang yang tergambar tanpa pelipatan ada di gambar, atau di isi kotak yang tergambar. */
function periksaTakAdaYangHilang(graf: GrafKeluarga, benih: number, jejak: string) {
  let acak = benih;
  const r = (n: number) => { acak = (acak * 1103515245 + 12345) % 2147483648; return Math.floor(acak / 2147483648 * n); };
  const penerima = new Set([graf.idPewaris, ...Object.keys(graf.orang).filter(() => !r(2 + r(8)))]);
  const lipat = lipatYangWafat(graf, id => graf.orang[id]!.statusHidup === 'wafat' && !penerima.has(id));
  const ringkas = ringkaskanSampaiMuat(lipat.graf, () => false, id => penerima.has(id) || adalahLipatan(id));
  const tata = tataPohon(ringkas.graf, U, 430);
  periksa(tata, jejak);
  const kotak = [...tata.kotak.keys()];
  expect(kotak.sort(), `${jejak}: kotak tidak tergambar`).toEqual(Object.keys(ringkas.graf.orang).sort());
  const terwakili = new Set(kotak.flatMap(id => [id, ...(ringkas.lipatan.get(id)?.isi ?? []), ...(lipat.isi.get(id) ?? [])]));
  for (const id of [...terwakili]) for (const satu of lipat.isi.get(id) ?? []) terwakili.add(satu);
  expect([...tataPohon(graf, U).kotak.keys()].filter(id => !graf.orang[id]!.penghubung && !terwakili.has(id)), `${jejak}: hilang`).toEqual([]);
  for (const id of penerima) expect(kotak, `${jejak}: penerima ${id}`).toContain(id);
}

test.each(EKSTREM)('$nama: tidak ada orang hilang, penerima tergambar', ({ nama, ukuran }) => {
  const { graf } = keluargaEkstrem(ukuran).kasus;
  for (let benih = 1; benih <= 3; benih++) periksaTakAdaYangHilang(graf, benih, `${nama} ${benih}`);
});

test('keluarga wajar acak: tidak ada orang hilang, penerima tergambar', () => {
  let acak = 3;
  const r = (n: number) => { acak = (acak * 1103515245 + 12345) % 2147483648; return Math.floor(acak / 2147483648 * n); };
  for (let kali = 0; kali < 150; kali++) {
    const { graf } = keluargaEkstrem({ istri: r(3), anakTiapIstri: r(4), cucuTiapAnak: r(3), cicitTiapCucu: r(2), saudara: r(4), keponakan: r(3), paman: r(3), sepupu: r(3), istriAyah: r(2), anakBeristriDua: !r(4) }).kasus;
    // Kerabat yang beristri dua, termasuk saudara almarhum (bentuk temuan tinjauan).
    const laki = Object.values(graf.orang).filter(o => o.jenisKelamin === 'L' && o.id !== graf.idPewaris);
    const suami = laki[r(laki.length)];
    if (suami) for (const id of ['W1', 'W2']) { graf.orang[id] = { id, jenisKelamin: 'P', statusHidup: 'hidup', agama: 'islam' }; graf.pernikahan.push({ idSuami: suami.id, idIstri: id, status: 'utuh' }); }
    // Buyut dengan saudara kakek: leluhur yang salah satu anaknya tetap tampil.
    for (const kakek of ['KA', 'KI']) if (r(2)) {
      const nenek = `N${kakek[1]}`;
      graf.orang[nenek] = { ...graf.orang[nenek]!, statusHidup: 'wafat' };
      graf.orang[`B${kakek}`] = { id: `B${kakek}`, jenisKelamin: 'L', statusHidup: 'wafat', agama: 'islam' };
      graf.orang[kakek] = { ...graf.orang[kakek]!, statusHidup: 'wafat', idAyah: `B${kakek}` };
      graf.orang[`SK${kakek}`] = { id: `SK${kakek}`, jenisKelamin: 'L', statusHidup: r(3) ? 'hidup' : 'wafat', agama: 'islam', idAyah: `B${kakek}` };
    }
    periksaTakAdaYangHilang(graf, kali + 1, `acak ${kali}`);
  }
});

test('buyut wafat yang punya dua anak tidak dilipat, jadi saudara kakek tetap tergambar', () => {
  const orang = (id: string, lain: object = {}) => [id, { id, jenisKelamin: 'L', statusHidup: 'wafat', agama: 'islam', ...lain }] as const;
  const graf = { idPewaris: 'P', pernikahan: [], orang: Object.fromEntries([
    orang('BUYUT'), orang('KAKEK', { idAyah: 'BUYUT' }), orang('SAUDARA_KAKEK', { idAyah: 'BUYUT', statusHidup: 'hidup' }),
    orang('AYAH', { idAyah: 'KAKEK' }), orang('P', { idAyah: 'AYAH' }),
  ]) } as unknown as GrafKeluarga;
  const lipat = lipatYangWafat(graf, id => graf.orang[id]!.statusHidup === 'wafat');
  expect([...tataPohon(lipat.graf, U, 430).kotak.keys()]).toContain('SAUDARA_KAKEK');
});
