// Pohon tidak merenggang: lebarnya sebanding dengan baris terlebarnya, berapa pun rumitnya keluarga.
import type { GrafKeluarga, IdOrang } from '@waris/engine';
import { describe, expect, test } from 'vitest';
import { tataPohon, type Tata } from '../tata';
import { keluargaAcak, pembuatKeluarga } from './keluargaAcak';
import { periksa } from './tata.periksa';

const U = { lebar: 170, tinggi: 78 };
const JARAK_KOTAK = 26;
const LEBAR_PANEL_SEMPIT = 390;
const BANYAK_KELUARGA = 600;
const BANYAK_KELUARGA_IPAR = 300;
/** Garis antarkeluarga ipar pasti bersilangan, jadi pohonnya sah melebar; batas ini menangkap yang melar tanpa henti (dulu puluhan kali). */
const KALI_MAKS_IPAR = 6;

function lebarBarisTerlebar({ kotak }: Tata): number {
  const banyakMenurutY = new Map<number, number>();
  for (const { y } of kotak.values()) banyakMenurutY.set(y, (banyakMenurutY.get(y) ?? 0) + 1);
  const terbanyak = Math.max(...banyakMenurutY.values());
  return terbanyak * U.lebar + (terbanyak - 1) * JARAK_KOTAK;
}
/** Simpangan garis yang dianggap lurus oleh tataPohon, ditambah pembulatan. */
const TOLERANSI_PX = 5;
const dekat = ([x1, y1]: [number, number], [x2, y2]: [number, number]) => Math.abs(x1 - x2) < TOLERANSI_PX && Math.abs(y1 - y2) < TOLERANSI_PX;
/** Garis tiap anak berujung di kotaknya dan berpangkal di orang tuanya sendiri (cincin nikah, bawah kotak, atau garis nikah yang melompat). */
function periksaGaris({ kotak, ruas }: Tata, graf: GrafKeluarga, jejak: string) {
  for (const { id, idAyah, idIbu } of Object.values(graf.orang)) {
    const orangTua = [idAyah, idIbu].filter((satu): satu is IdOrang => !!satu && !!graf.orang[satu]);
    if (!orangTua.length) continue;
    const keluarga = ruas.filter(({ milik }) => { const anggota = milik.split('|'); return anggota.length > orangTua.length && orangTua.every((satu, i) => anggota[i] === satu) && anggota.slice(orangTua.length).includes(id); });
    const ujung = keluarga.flatMap(({ titik: [x1, y1, x2, y2] }): Array<[number, number]> => [[x1, y1], [x2, y2]]);
    const anak = kotak.get(id)!;
    expect(ujung.some(titik => dekat(titik, [anak.x + U.lebar / 2, anak.y]) || dekat(titik, [anak.x, anak.y + U.tinggi / 2])), `${jejak}: garis tidak sampai ke ${id}`).toBe(true);
    const atas = orangTua.map(satu => kotak.get(satu)!);
    const pangkal: Array<[number, number]> = atas.map(k => [k.x + U.lebar / 2, k.y + U.tinggi]);
    if (atas.length === 2) pangkal.push([(atas[0]!.x + atas[1]!.x + U.lebar) / 2, atas[0]!.y + U.tinggi / 2]);
    const garisNikah = ruas.filter(({ milik }) => milik === orangTua.join('|') || milik === [...orangTua].reverse().join('|'));
    const diGarisNikah = ([x, y]: [number, number]) => orangTua.length === 2 && garisNikah.some(({ titik: [x1, y1, x2, y2] }) => y1 === y2 && Math.abs(y - y1) < 1 && x > Math.min(x1, x2) - TOLERANSI_PX && x < Math.max(x1, x2) + TOLERANSI_PX);
    expect(ujung.some(titik => pangkal.some(satu => dekat(titik, satu)) || diGarisNikah(titik)), `${jejak}: garis ${id} tidak berpangkal di orang tuanya`).toBe(true);
  }
}
/** Rantai yang memuat orang berpasangan lebih dari dua tidak mungkin berjajar seluruhnya bersebelahan. */
function periksaPasangan({ kotak }: Tata, graf: GrafKeluarga, jejak: string) {
  const berpasangan = [...graf.pernikahan.map(n => [n.idSuami, n.idIstri]), ...Object.values(graf.orang).flatMap(o => (o.idAyah && o.idIbu ? [[o.idAyah, o.idIbu]] : []))];
  const pasanganDari = (id: IdOrang) => new Set(berpasangan.filter(p => p.includes(id)).flat().filter(lain => lain !== id));
  const rantaiBercabang = (awal: IdOrang) => {
    const rantai = new Set([awal]);
    for (const id of rantai) for (const lain of pasanganDari(id)) rantai.add(lain);
    return [...rantai].some(id => pasanganDari(id).size > 2);
  };
  for (const { idSuami, idIstri } of graf.pernikahan) {
    const [a, b] = [kotak.get(idSuami)!, kotak.get(idIstri)!];
    if (a.y !== b.y || rantaiBercabang(idSuami)) continue;
    const diAntaranya = [...kotak].filter(([, k]) => k.y === a.y && k.x > Math.min(a.x, b.x) && k.x < Math.max(a.x, b.x)).map(([id]) => id);
    expect(diAntaranya, `${jejak}: ${idSuami} dan ${idIstri} terpisah`).toEqual([]);
  }
}
function periksaLebar(graf: GrafKeluarga, lebarMaks: number | undefined, jejak: string, kaliMaks = 2) {
  const tata = tataPohon(graf, U, lebarMaks);
  periksa(tata, jejak);
  expect(tata.kotak.size, `${jejak}: orang hilang`).toBe(Object.keys(graf.orang).length);
  periksaGaris(tata, graf, jejak);
  periksaPasangan(tata, graf, jejak);
  expect(tata.lebar / lebarBarisTerlebar(tata), `${jejak}: terlalu renggang (${Math.round(tata.lebar)} px)`).toBeLessThanOrEqual(kaliMaks);
}

/** "id:kelamin:ayah:ibu" per orang, "suami+istri" per pernikahan. */
function dariCatatan(orang: string, nikah = ''): GrafKeluarga {
  const pembuat = pembuatKeluarga();
  for (const satu of orang.split(' ')) { const [id, kelamin, ayah, ibu] = satu.split(':'); pembuat.lahir(id!, kelamin as 'L' | 'P', ayah || undefined, ibu || undefined); }
  for (const satu of nikah.split(' ').filter(Boolean)) { const [suami, istri] = satu.split('+'); pembuat.nikah(suami!, istri!); }
  return pembuat.graf();
}
/** Khal hanya tercatat lewat kakek, ibu lewat kakek dan nenek; dulu 20.890 px. */
const SAUDARA_KAKEK = dariCatatan('BY:L KA:L:BY SK:L:BY A:L:KA:NA P:L:A:I I:P:KI:NI KI:L KHAL:L:KI AP:P:P CP:L::AP SB:P::I NA:P NI:P');
/** Ibu istri saudara: ia tersambung hanya lewat anaknya. */
const BESAN = dariCatatan('AY:L:KA:NA IB:P KA:L NA:P PAMAN:L:KA:NA P:P:AY:IB SDR:L:AY:IB SDRI:P:AY:IB MERTUA_SDR:P W:P::MERTUA_SDR KEP:P:SDR:W KEP2:P:SDR', 'SDR+W');
const SUAMI_LAIN_IBU_TIRI = dariCatatan('KA:L NA:P AY:L:KA:NA PAMAN:L:KA:NA PAMAN2:L:KA:NA IB:P TIRI:P SUAMI_TIRI:L P:P:AY:IB SDR:L:AY:IB', 'AY+TIRI SUAMI_TIRI+TIRI');
const DUA_SAUDARA_DUA_SAUDARI = dariCatatan('A:L P:L:A S:L:A B:L W1:P:B W2:P:B', 'P+W1 S+W2');
/** Dari isian; dulu 30.744 px. */
const DUA_PULUH_DUA_ORANG = dariCatatan('P:L:O3:O14 O1:P::O19 O2:L:O16:O1 O3:L:O4:O5 O4:L O5:P O6:L:O4:O5 O7:L:O6 O8:L:P O9:P:O2:O20 O10:L:P O11:P:O10 O12:L:O8 O13:P:P O14:P::O15 O15:P O16:L:O17:O18 O17:L O18:P O19:P O20:P::O21 O21:P', 'P+O1');
/** Isian keliru, tetapi bisa datang dari berkas atau tautan: orang tua dan anak jatuh di baris yang sama. */
const SAUDARA_MENIKAHI_KEPONAKAN = dariCatatan('AY:L P:L:AY S1:L:AY S2:L:AY KP:P:S2 KL:L:S2 W:P', 'P+W S1+KP');

describe.each([['lebar bebas', undefined], ['panel sempit', LEBAR_PANEL_SEMPIT]] as const)('%s', (nama, lebarMaks) => {
  test.each([['saudara kakek', SAUDARA_KAKEK], ['22 orang', DUA_PULUH_DUA_ORANG], ['besan', BESAN], ['suami lain ibu tiri', SUAMI_LAIN_IBU_TIRI], ['dua saudara, dua saudari', DUA_SAUDARA_DUA_SAUDARI]])('%s', (bentuk, graf) => periksaLebar(graf, lebarMaks, `${nama} ${bentuk}`));
  test('saudara menikahi keponakan: lebarnya tetap berhingga dan wajar', () => {
    const tata = tataPohon(SAUDARA_MENIKAHI_KEPONAKAN, U, lebarMaks);
    periksa(tata, nama);
    expect(tata.lebar / lebarBarisTerlebar(tata)).toBeLessThanOrEqual(2);
  });
  // Dulu 19.023 px (11 orang) dan 38.703 px (22 orang).
  test.each([1980, 10634])('keluarga berbenih %i yang dulu melar', benih => periksaLebar(keluargaAcak(benih), lebarMaks, `${nama} ${benih}`));
  test(`${BANYAK_KELUARGA} keluarga acak`, () => {
    for (let benih = 1; benih <= BANYAK_KELUARGA; benih++) periksaLebar(keluargaAcak(benih), lebarMaks, `${nama} benih ${benih}`);
  });
  test(`${BANYAK_KELUARGA_IPAR} keluarga acak dengan ipar berantai`, () => {
    for (let benih = 1; benih <= BANYAK_KELUARGA_IPAR; benih++) periksaLebar(keluargaAcak(benih, true), lebarMaks, `${nama} ipar ${benih}`, KALI_MAKS_IPAR);
  });
});

test('saudara kakek berdiri tepat di sebelah kakek, dan susunannya selalu sama', () => {
  const { kotak } = tataPohon(SAUDARA_KAKEK, U);
  expect(kotak.get('KA')!.x - kotak.get('SK')!.x).toBeCloseTo(U.lebar + JARAK_KOTAK, 0);
  expect([...tataPohon(SAUDARA_KAKEK, U).kotak]).toEqual([...kotak]);
});
