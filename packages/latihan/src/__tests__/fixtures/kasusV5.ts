// Contoh Kasus versi 1–5 untuk uji @waris/latihan dan apps/web (diimpor lewat jalur relatif; bukan bagian ekspor paket).
import type { GrafKeluarga, Orang } from '@waris/engine';
import { p } from '@waris/engine/fixtures/bab16';
import { grafAnakBersaudara } from '@waris/engine/fixtures/munasakhatGharqa';
import { kasusBaru, type Kasus } from '../../kasus.js';

const WAFAT = { statusHidup: 'wafat' } as const;
const tirkahMentah = { kotor: '1200', tajhiz: '0', hutang: '0', wasiat: '0' };
const anakPW = (id: string, tambahan: object = {}) => ({ ...p(id, 'L', { idAyah: 'PW' }), nama: id, ...tambahan });

const grafLama = {
  idPewaris: 'PW',
  orang: { PW: p('PW', 'L', WAFAT), ALI: anakPW('ALI'), BADU: anakPW('BADU', { membunuhPewaris: true }), DEDI: anakPW('DEDI') },
  pernikahan: [],
};

/** Versi 4: PW wafat, BADU menyebabkan wafatnya (tanda lama pada orangnya), lalu ALI wafat. */
export const kasusLama = (ubah: object = {}): string => JSON.stringify({
  versi: 4, jenisKasus: 'nyata', graf: grafLama, tirkah: tirkahMentah, satuanPembulatan: '1', urutanWafat: ['ALI'], ...ubah,
});

const { DEDI, ...orangSelainDedi } = grafLama.orang;
/** Satu berkas per versi lama, masing-masing memakai bidang yang baru ada di versi itu. */
export const CONTOH_LAMA: Record<1 | 2 | 3 | 4, string> = {
  1: kasusLama({ versi: 1, jenisKasus: undefined }),
  2: kasusLama({ versi: 2, jenisKasus: undefined, rincianHarta: { tabungan: '1200' }, urutanWafat: [] }),
  3: kasusLama({
    versi: 3, jenisKasus: undefined, urutanWafat: [],
    graf: { ...grafLama, orang: { ...orangSelainDedi, DEDI: { ...DEDI, ...WAFAT } } },
    gharqa: { anggota: ['PW', 'DEDI'], keadaan: 'serentak', tirkah: { DEDI: tirkahMentah } }, wafatSesudahDibagi: ['ALI'],
  }),
  4: kasusLama({
    urutanWafat: ['ALI', 'DEDI'], pintu: 'lama', kelompokDijawab: { PW: ['anak', 'halLain'] }, hamilDijawab: [], saya: 'DEDI',
    waktu: { ALI: { wafat: { tahun: 2020, kiraKira: false } } }, urutanDijawab: ['ALI'], belumPasti: [{ jenis: 'urutan', a: 'ALI', b: 'DEDI', bersamaan: false }],
    dikandungSetelahWafat: { BADU: 'PW' }, sudahDiterima: { BADU: '5' }, nama: 'Keluarga PW',
  }),
};

const kasusDari = (graf: GrafKeluarga, ubah: Partial<Kasus>): Kasus =>
  ({ ...kasusBaru('L'), graf, tirkah: { kotor: 4800n, tajhiz: 0n, hutang: 0n, wasiat: 0n }, ...ubah });

/** KB 16 MG1: A wafat, lalu anaknya B dan C wafat bersamaan. */
export const kasusMG1 = (): Kasus =>
  kasusDari(grafAnakBersaudara, { urutanWafat: [{ anggota: ['B', 'C'], keadaan: 'serentak' }] });

/** KB 16 MG5: B (almarhum pertama) dan C wafat bersamaan, lalu DC wafat. */
export function kasusMG5(): Kasus {
  const { orang } = grafAnakBersaudara;
  const graf = { ...grafAnakBersaudara, idPewaris: 'B', orang: { ...orang, B: { ...orang.B!, ...WAFAT }, C: { ...orang.C!, ...WAFAT } } };
  const tirkah = { kotor: 2400n, tajhiz: 0n, hutang: 0n, wasiat: 0n };
  return kasusDari(graf, { gharqa: { anggota: ['B', 'C'], keadaan: 'serentak', tirkah: { C: tirkah } }, urutanWafat: ['DC'] });
}

/** Almarhum dengan `jumlahOrang - 1` anak laki-laki. */
export function keluargaDengan(jumlahOrang: number): Kasus {
  const anak = Array.from({ length: jumlahOrang - 1 }, (_, urutan): Orang => p(`A${urutan}`, 'L', { idAyah: 'PW' }));
  const orang = Object.fromEntries([p('PW', 'L', WAFAT), ...anak].map(satu => [satu.id, satu]));
  return kasusDari({ idPewaris: 'PW', orang, pernikahan: [] }, {});
}
