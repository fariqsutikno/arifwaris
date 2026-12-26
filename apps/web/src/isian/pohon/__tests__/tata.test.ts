// Pohon dari keluarga acak: kotak tidak bertumpuk, garis tidak menembus kotak, orang tua tepat di atas anaknya.
import type { GrafKeluarga, IdOrang } from '@waris/engine';
import { expect, test } from 'vitest';
import { ringkaskanSampaiMuat } from '../ringkas';
import { lipatYangWafat, tataPohon } from '../tata';
import { periksa } from './tata.periksa';

const U = { lebar: 170, tinggi: 78 };
const buat = (orang: Array<[IdOrang, 'L' | 'P', (IdOrang | undefined)?, (IdOrang | undefined)?]>, nikah: Array<[IdOrang, IdOrang]> = []) => ({
  idPewaris: 'P', pernikahan: nikah.map(([idSuami, idIstri]) => ({ idSuami, idIstri, status: 'utuh' })),
  orang: Object.fromEntries(orang.map(([id, jenisKelamin, idAyah, idIbu]) => [id, { id, jenisKelamin, statusHidup: 'hidup', agama: 'islam', ...(idAyah ? { idAyah } : {}), ...(idIbu ? { idIbu } : {}) }])),
}) as unknown as GrafKeluarga;

test('kakek-nenek kedua sisi: tiap pasangan tepat di atas anaknya', () => {
  const graf = buat([['P', 'L', 'A', 'I'], ['A', 'L', 'KA', 'NA'], ['I', 'P', 'KI', 'NI'], ['KA', 'L'], ['NA', 'P'], ['KI', 'L'], ['NI', 'P']]);
  const tata = tataPohon(graf, U);
  const tengah = (...ids: IdOrang[]) => ids.reduce((n, id) => n + tata.kotak.get(id)!.x, 0) / ids.length;
  expect(tengah('KA', 'NA')).toBeCloseTo(tengah('A'), 0);
  expect(tengah('KI', 'NI')).toBeCloseTo(tengah('I'), 0);
  expect(tengah('A', 'I')).toBeCloseTo(tengah('P'), 0);
});

test('dua istri mengapit; anak yang ibunya belum diketahui turun dari ayahnya', () => {
  const tata = tataPohon(buat([['P', 'L'], ['S1', 'P'], ['S2', 'P'], ['N', 'L', 'P'], ['M', 'L', 'P', 'S2']], [['P', 'S1'], ['P', 'S2']]), U);
  const x = (id: IdOrang) => tata.kotak.get(id)!.x;
  expect(x('S1')).toBeLessThan(x('P')); expect(x('P')).toBeLessThan(x('S2'));
  expect(x('P') - x('S1')).toBeLessThan(U.lebar * 1.5);
  periksa(tata, 'dua istri');
});

test('yang sudah wafat dilipat, kecuali yang menghubungkan kerabat lain', () => {
  const orang: Parameters<typeof buat>[0] = [['P', 'L', 'A', 'I'], ['A', 'L', 'KA', 'NA'], ['I', 'P', undefined, 'NI'], ['KA', 'L', 'B1'], ['NA', 'P'], ['NI', 'P'], ['B1', 'L']];
  const wafat = (id: IdOrang) => ['KA', 'NA', 'NI', 'B1'].includes(id);
  expect([...lipatYangWafat(buat(orang), wafat).isi].map(([id, isi]) => [id, isi.length])).toEqual([['LIPAT:A', 3], ['LIPAT:I', 1]]);
  // Kakek-nenek dengan dua anak: tetap satu kotak, garisnya ke keduanya.
  const berdua = lipatYangWafat(buat([...orang, ['PAMAN', 'L', 'KA', 'NA']]), wafat);
  expect([...berdua.isi].map(([id, isi]) => [id, isi.length])).toEqual([['LIPAT:A', 3], ['LIPAT:I', 1]]);
  expect(berdua.graf.orang['PAMAN']!.idAyah).toBe('LIPAT:A');
});

test('keluarga acak', () => {
  let benih = 7;
  const r = (n: number) => { benih = (benih * 1103515245 + 12345) % 2147483648; return Math.floor(benih / 2147483648 * n); };
  for (let kali = 0; kali < 150; kali++) {
    const orang: Parameters<typeof buat>[0] = [['P', 'L', 'A', 'I'], ['A', 'L'], ['I', 'P']];
    const nikah: Array<[IdOrang, IdOrang]> = [];
    const perempuan = !!r(2);
    if (perempuan) orang[0] = ['P', 'P', 'A', 'I'];
    if (r(2)) { orang[1] = ['A', 'L', 'KA', 'NA']; orang.push(['KA', 'L'], ['NA', 'P']); for (let i = r(3); i--;) orang.push([`PM${i}`, 'L', 'KA', 'NA']); }
    if (r(2)) { orang[2] = ['I', 'P', undefined, 'NI']; orang.push(['NI', 'P']); }
    const istri = Array.from({ length: r(5) }, (_, i) => `S${i}`);
    istri.forEach(id => { orang.push([id, perempuan ? 'L' : 'P']); nikah.push(perempuan ? [id, 'P'] : ['P', id]); });
    for (let i = r(6); i--;) {
      orang.push([`N${i}`, r(2) ? 'L' : 'P', perempuan ? undefined : 'P', perempuan ? 'P' : istri[r(istri.length + 1)]]);
      if (!r(3)) { const L = orang.at(-1)![1] === 'L'; if (r(2)) { orang.push([`NS${i}`, L ? 'P' : 'L']); nikah.push(L ? [`N${i}`, `NS${i}`] : [`NS${i}`, `N${i}`]); }
        for (let j = 1 + r(3); j--;) orang.push([`C${i}${j}`, 'L', ...(L ? [`N${i}`] : [undefined, `N${i}`]) as [IdOrang?, IdOrang?]]); }
    }
    for (const lebarMaks of [380, undefined]) periksa(tataPohon(buat(orang, nikah), U, lebarMaks), `keluarga ${kali} ${lebarMaks ? 'sempit' : 'lebar'} ${JSON.stringify(orang)}`);
    const { graf, lipatan } = ringkaskanSampaiMuat(buat(orang, nikah), () => false, () => false);
    periksa(tataPohon(graf, U, 380), `terlipat ${kali}`);
    expect(Object.keys(graf.orang).length - lipatan.size + [...lipatan.values()].reduce((n, l) => n + l.isi.length, 0), `orang hilang ${kali}`).toBe(orang.length);
    periksaTampil(buat(orang, nikah), graf, lipatan, tataPohon(graf, U, 380).kotak, `tampil ${kali}`);
  }
});

test('panel sempit: suami-istri tetap sebaris, anak-cucu di bawahnya, dan garisnya menunjukkan anak siapa', () => {
  const graf = buat([['P', 'L'], ['S', 'P'], ['A1', 'L', 'P', 'S'], ['A2', 'P', 'P'], ['M', 'P'], ['C', 'L', 'A1', 'M']], [['P', 'S'], ['A1', 'M']]);
  const { kotak, cincin, ruas, tumpuk } = tataPohon(graf, U, 300);
  const satu = (id: IdOrang) => kotak.get(id)!;
  expect(tumpuk).toBe(true);
  expect(satu('S').y).toBe(satu('P').y); expect(satu('M').y).toBe(satu('A1').y);
  expect(satu('A1').x).toBe(satu('A2').x);
  expect(satu('C').y).toBeGreaterThan(satu('A1').y); expect(satu('C').x).toBeGreaterThan(satu('A1').x);
  const berangkatDariCincin = (milik: string) => ruas.some(r => r.milik === milik && cincin.some(([x, y]) => r.titik[0] === x && r.titik[1] === y));
  expect(berangkatDariCincin('P|S|A1')).toBe(true); expect(berangkatDariCincin('P|A2')).toBe(false); expect(berangkatDariCincin('A1|M|C')).toBe(true);
});

test.each([
  ['anak dari istri pertama + anak yang ibunya belum diketahui', [['N1', 'S1'], ['N2']]],
  ['satu anak dari tiap istri', [['N1', 'S1'], ['N2', 'S2']]],
  ['satu anak dari tiap istri + satu belum diketahui', [['N1', 'S1'], ['N2'], ['N3', 'S2']]],
] as Array<[string, Array<[IdOrang, IdOrang?]>]>)('anak tunggal tepat lurus di bawah orang tuanya: %s', (_nama, anak) => {
  const graf = buat([['P', 'L', 'A', 'I'], ['A', 'L'], ['I', 'P'], ['S1', 'P'], ['S2', 'P'], ...anak.map(([id, ibu]): [IdOrang, 'L', IdOrang, (IdOrang | undefined)?] => [id, 'L', 'P', ibu])], [['P', 'S1'], ['P', 'S2']]);
  const tata = tataPohon(graf, U);
  const x = (id: IdOrang) => tata.kotak.get(id)!.x;
  for (const [id, ibu] of anak) expect(Math.abs(x(id) - (ibu ? (x('P') + x(ibu)) / 2 : x('P'))), id).toBeLessThan(3);
  periksa(tata, _nama);
});

test('pohon kecil dilipat bertahap, hanya sampai muat, dan yang punya harta sendiri tidak dilipat', () => {
  const graf = buat([['P', 'L', 'A', 'I'], ['A', 'L', 'KA'], ['I', 'P'], ['KA', 'L'], ['PM1', 'L', 'KA'], ['PM2', 'L', 'KA'], ['B1', 'L', 'A', 'I'], ['B2', 'P', 'A', 'I'],
    ['S1', 'P'], ['S2', 'P'], ['S3', 'P'], ['N1', 'L', 'P', 'S1'], ['C1', 'L', 'N1'], ['C2', 'P', 'N1'], ['N2', 'P', 'P', 'S2']], [['P', 'S1'], ['P', 'S2'], ['P', 'S3']]);
  const sebutan = (muat: (g: GrafKeluarga) => boolean, jangan: IdOrang[] = []) => [...ringkaskanSampaiMuat(graf, muat, id => jangan.includes(id)).lipatan.values()].map(satu => satu.sebutan);
  expect(sebutan(() => true)).toEqual([]);
  expect(sebutan(g => !g.orang['B1'])).toEqual(['2 saudara', '2 kerabat lain']);
  expect(sebutan(() => false)).toEqual(['2 saudara', '3 kerabat ayah', '3 istri', '2 anak dan keluarganya']);
  expect([...ringkaskanSampaiMuat(graf, () => false, () => false, new Set(['RINGKAS:CUCU:N1'])).lipatan.values()].map(satu => satu.sebutan)).toEqual(['2 saudara', '3 kerabat ayah', '3 istri']);
  expect(sebutan(() => false, ['B1'])).toEqual(['3 kerabat ayah', '3 istri', '2 anak dan keluarganya']);
  const { graf: ringkas } = ringkaskanSampaiMuat(graf, () => false, () => false, new Set(['RINGKAS:CUCU:N1']));
  expect(ringkas.orang['N1']!.idIbu).toBe('RINGKAS:ISTRI');
  const tata = tataPohon(ringkas, U, 400);
  periksa(tata, 'terlipat');
  expect(tata.ruas.filter(r => r.milik === 'RINGKAS:ATAS:A|A')).toHaveLength(1);
});

/** Tiap orang tampil tepat sekali (di pohon atau di dalam lipatan), dan tiap kotak tergambar di pohon, jadi tersambung ke pewaris. */
function periksaTampil(graf: GrafKeluarga, ringkas: GrafKeluarga, lipatan: Map<IdOrang, { isi: IdOrang[] }>, kotak: Map<IdOrang, unknown>, jejak: string) {
  const tampil = [...Object.keys(ringkas.orang).filter(id => !id.startsWith('RINGKAS:')), ...[...lipatan.values()].flatMap(l => l.isi)];
  expect(tampil.sort(), `${jejak}: orang hilang atau ganda`).toEqual(Object.keys(graf.orang).sort());
  expect([...kotak.keys()].sort(), `${jejak}: kotak tidak tersambung`).toEqual(Object.keys(ringkas.orang).sort());
}

/** Pewaris perempuan: ayah anak boleh berbeda-beda (mantan suami), dan semua anak tercatat sebagai anak ibunya. */
const pewarisPerempuan = (anak: Array<[IdOrang, IdOrang | undefined]>, suami: IdOrang[]) => buat([
  ['P', 'P', 'A', 'I'], ['A', 'L'], ['I', 'P'], ...suami.map((id): [IdOrang, 'L'] => [id, 'L']),
  ...anak.map(([id, ayah]): [IdOrang, 'L', IdOrang | undefined, IdOrang] => [id, 'L', ayah, 'P']),
], suami.map((id): [IdOrang, IdOrang] => [id, 'P']));

test.each([
  ['dua anak tanpa ayah yang tercatat', [['N1', undefined], ['N2', undefined]], []],
  ['satu anak berayah H, satu tanpa ayah', [['N1', 'H'], ['N2', undefined]], ['H']],
  ['satu anak tanpa ayah, satu berayah H', [['N1', undefined], ['N2', 'H']], ['H']],
] as Array<[string, Array<[IdOrang, IdOrang | undefined]>, IdOrang[]]>)('pewaris perempuan, lipatan keturunan: %s', (nama, anak, suami) => {
  const graf = pewarisPerempuan(anak, suami);
  const { graf: ringkas, lipatan } = ringkaskanSampaiMuat(graf, () => false, () => false);
  const tata = tataPohon(ringkas, U);
  periksaTampil(graf, ringkas, lipatan, tata.kotak, nama);
  periksa(tata, nama);
  expect(ringkas.orang['RINGKAS:KETURUNAN']!.idAyah, `${nama}: ayah hanya bila dimiliki semua anak`).toBeUndefined();
});

test('pewaris perempuan, lima anak dari lima ayah: kotak anak hanya memakai orang tua yang sama untuk semua anak', () => {
  const anak: Array<[IdOrang, IdOrang]> = [1, 2, 3, 4, 5].map(i => [`N${i}`, `F${i}`]);
  const graf = pewarisPerempuan(anak, anak.map(([, ayah]) => ayah));
  const { graf: ringkas, lipatan } = ringkaskanSampaiMuat(graf, g => !!g.orang['RINGKAS:ANAK'], () => false);
  const tata = tataPohon(ringkas, U);
  periksaTampil(graf, ringkas, lipatan, tata.kotak, 'lima ayah');
  periksa(tata, 'lima ayah');
  expect(ringkas.orang['RINGKAS:ANAK']!.idIbu).toBe('P');
  expect(ringkas.orang['RINGKAS:ANAK']!.idAyah).toBeUndefined();
});

test.each([
  ['anak perempuan, cucu berayah berbeda', 'P', ['F1', 'F2'], { idIbu: 'N1' }],
  ['anak perempuan, satu cucu tanpa ayah', 'P', ['F1', undefined], { idIbu: 'N1' }],
  ['anak laki-laki, satu cucu tanpa ibu', 'L', ['F1', undefined], { idAyah: 'N1' }],
] as Array<[string, 'L' | 'P', Array<IdOrang | undefined>, { idAyah?: IdOrang; idIbu?: IdOrang }]>)('kotak cucu hanya memakai orang tua yang sama: %s', (nama, kelamin, pasangan, harap) => {
  const laki = kelamin === 'L';
  const ada = pasangan.filter((id): id is IdOrang => !!id);
  const graf = buat([['P', 'L'], ['N1', kelamin, 'P'], ...ada.map((id): [IdOrang, 'L' | 'P'] => [id, laki ? 'P' : 'L']),
    ...pasangan.map((id, i): [IdOrang, 'L', IdOrang | undefined, IdOrang | undefined] => [`C${i}`, 'L', laki ? 'N1' : id, laki ? id : 'N1'])],
  ada.map((id): [IdOrang, IdOrang] => (laki ? ['N1', id] : [id, 'N1'])));
  const { graf: ringkas, lipatan } = ringkaskanSampaiMuat(graf, g => !!g.orang['RINGKAS:CUCU:N1'], () => false);
  const kotak = ringkas.orang['RINGKAS:CUCU:N1']!;
  expect({ idAyah: kotak.idAyah, idIbu: kotak.idIbu }).toEqual(harap);
  const tata = tataPohon(ringkas, U);
  periksaTampil(graf, ringkas, lipatan, tata.kotak, nama);
  periksa(tata, nama);
});

test('kotak cucu dari anak laki-laki beristri dua, cucunya beribu berbeda: digantung di ayahnya saja', () => {
  const graf = buat([['P', 'L'], ['N1', 'L', 'P'], ['M1', 'P'], ['M2', 'P'], ['C1', 'L', 'N1', 'M1'], ['C2', 'L', 'N1', 'M2']], [['N1', 'M1'], ['N1', 'M2']]);
  const kotak = ringkaskanSampaiMuat(graf, g => !!g.orang['RINGKAS:CUCU:N1'], () => false).graf.orang['RINGKAS:CUCU:N1']!;
  expect([kotak.idAyah, kotak.idIbu]).toEqual(['N1', undefined]);
});
