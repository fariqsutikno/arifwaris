// Pohon tidak merenggang: lebarnya sebanding dengan baris terlebarnya, berapa pun rumitnya keluarga.
import type { GrafKeluarga } from '@waris/engine';
import { describe, expect, test } from 'vitest';
import { tataPohon, type Tata } from '../tata';
import { keluargaAcak, pembuatKeluarga } from './keluargaAcak';
import { periksa } from './tata.periksa';

const U = { lebar: 170, tinggi: 78 };
const JARAK_KOTAK = 26;
const LEBAR_PANEL_SEMPIT = 390;
const BANYAK_KELUARGA = 600;

function lebarBarisTerlebar({ kotak }: Tata): number {
  const banyakMenurutY = new Map<number, number>();
  for (const { y } of kotak.values()) banyakMenurutY.set(y, (banyakMenurutY.get(y) ?? 0) + 1);
  const terbanyak = Math.max(...banyakMenurutY.values());
  return terbanyak * U.lebar + (terbanyak - 1) * JARAK_KOTAK;
}
function periksaLebar(graf: GrafKeluarga, lebarMaks: number | undefined, jejak: string) {
  const tata = tataPohon(graf, U, lebarMaks);
  periksa(tata, jejak);
  expect(tata.kotak.size, `${jejak}: orang hilang`).toBe(Object.keys(graf.orang).length);
  expect(tata.lebar / lebarBarisTerlebar(tata), `${jejak}: terlalu renggang (${Math.round(tata.lebar)} px)`).toBeLessThanOrEqual(2);
}

/** Buyut → {kakek, saudara kakek}; kakek pihak ibu beristri lagi dan nenek pihak ibu punya anak dari suami lain. */
function denganSaudaraKakek(): GrafKeluarga {
  const { lahir, nikah, graf } = pembuatKeluarga();
  lahir('P', 'L', 'A', 'I'); lahir('A', 'L', 'KA', 'NA'); lahir('I', 'P', 'KI', 'NI');
  lahir('BUYUT', 'L'); lahir('KA', 'L', 'BUYUT'); lahir('SK', 'L', 'BUYUT'); lahir('NA', 'P'); lahir('KI', 'L'); lahir('NI', 'P');
  lahir('KHAL', 'L', 'KI', 'NI'); lahir('KHAL_SEIBU', 'L', undefined, 'NI'); lahir('ISTRI_KI', 'P'); nikah('KI', 'ISTRI_KI');
  lahir('N', 'P', 'P'); lahir('C', 'L', undefined, 'N');
  return graf();
}

describe.each([['lebar bebas', undefined], ['panel sempit', LEBAR_PANEL_SEMPIT]] as const)('%s', (nama, lebarMaks) => {
  test('saudara kakek tidak terlempar jauh dari kakek', () => periksaLebar(denganSaudaraKakek(), lebarMaks, nama));
  // Dulu 19.023 px (11 orang) dan 38.703 px (22 orang).
  test.each([1980, 10634])('keluarga berbenih %i yang dulu melar', benih => periksaLebar(keluargaAcak(benih), lebarMaks, `${nama} ${benih}`));
  test(`${BANYAK_KELUARGA} keluarga acak`, () => {
    for (let benih = 1; benih <= BANYAK_KELUARGA; benih++) periksaLebar(keluargaAcak(benih), lebarMaks, `${nama} benih ${benih}`);
  });
});

test('saudara kakek berdiri tepat di sebelah kakek, dan susunannya selalu sama', () => {
  const { kotak } = tataPohon(denganSaudaraKakek(), U);
  expect(kotak.get('KA')!.x - kotak.get('SK')!.x).toBeCloseTo(U.lebar + JARAK_KOTAK, 0);
  expect([...tataPohon(denganSaudaraKakek(), U).kotak]).toEqual([...kotak]);
});
