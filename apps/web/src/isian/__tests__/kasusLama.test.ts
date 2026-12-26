// Kasus versi 4 yang dibuka di isian baru: tetap terbuka seperti dulu, tidak menagih orang yang sudah tercatat di kartu
// lain, dan angkanya tidak berubah.
import { p } from '@waris/engine/fixtures/bab16';
import { describe, expect, it } from 'vitest';
import { dariJson, type Kasus } from '../../kasus';
import { kasusLengkap } from '../../layar/KonfirmasiKasusBaru';
import { bolehDiHasil, langkahTerjauh } from '../../layar/wizard/validasi';
import { ringkasKasus } from '../../riwayat';
import { t } from '../../terjemah';
import { keadaanAwal, pengurangKeadaan } from '../../keadaan';
import { jawabPilihan } from '../perubahan';
import { dicentang, nilaiPilihan, sesuaikanLama, tempatOrang } from '../pertanyaan';
import { cari, lengkapi, semua } from './keluargaUji';

const WAFAT = { statusHidup: 'wafat' } as const;
const nikah = (idSuami: string, idIstri: string) => ({ idSuami, idIstri, status: 'utuh' as const });

/** PW wafat; istri SITI hidup; anak ALI (wafat sesudahnya, beranak CUCU) dan BADU; anak pr DINI wafat lebih dulu (beranak EKO);
 *  saudara FAJAR wafat lebih dulu (beranak GANI). */
function berkas(ubah: object = {}, tambahan: ReturnType<typeof p>[] = [], nikahLain: ReturnType<typeof nikah>[] = []): Kasus {
  const orang = [p('AYAHPW', 'L', WAFAT), p('PW', 'L', { ...WAFAT, idAyah: 'AYAHPW' }), p('SITI', 'P'),
    p('ALI', 'L', { idAyah: 'PW', idIbu: 'SITI' }), p('BADU', 'L', { idAyah: 'PW', idIbu: 'SITI' }), p('CUCU', 'L', { idAyah: 'ALI' }),
    p('DINI', 'P', { idAyah: 'PW', idIbu: 'SITI', ...WAFAT }), p('EKO', 'L', { idIbu: 'DINI' }),
    p('FAJAR', 'L', { idAyah: 'AYAHPW', ...WAFAT }), p('GANI', 'L', { idAyah: 'FAJAR' }), ...tambahan];
  const hasil = dariJson(JSON.stringify({
    versi: 4, jenisKasus: 'nyata', tirkah: { kotor: '2400', tajhiz: '0', hutang: '0', wasiat: '0' }, satuanPembulatan: '1',
    graf: { idPewaris: 'PW', orang: Object.fromEntries(orang.map(o => [o.id, o])), pernikahan: [nikah('PW', 'SITI'), ...nikahLain] },
    urutanWafat: ['ALI'], pintu: 'lama', ...ubah,
  }));
  if (!hasil.berhasil) throw new Error(hasil.pesan);
  return hasil.kasus;
}
const LENGKAP = ['pasangan', 'anak', 'orangTua', 'kakekNenek', 'saudara', 'jauh', 'halLain', 'dzawilArham'];

describe('urutan yang dulu ditunda (F1)', () => {
  const kasus = () => berkas({ urutanWafat: ['ALI', 'BADU'], kelompokDijawab: { PW: LENGKAP, ALI: LENGKAP, BADU: LENGKAP },
    belumPasti: [{ jenis: 'urutan', a: 'ALI', b: 'BADU', bersamaan: false }] });

  it('kasusnya tetap terbuka di Hasil, riwayat, dan tautan bagikan, dengan urutan yang tersimpan', () => {
    expect(kasus().urutanWafat).toEqual(['ALI', 'BADU']);
    expect(bolehDiHasil(kasus())).toBe(true);   // riwayat: bukaDiHitung
    expect(kasusLengkap(kasus())).toBe(true);   // tautan bagikan
    expect(pengurangKeadaan(keadaanAwal(null, null), { jenis: 'MUAT', kasus: kasus() }).layar).toBe('hasil');
  });

  it('isian tetap menanyakannya', () => {
    expect(cari(kasus(), 'urutan:ALI:BADU')!.kurang).not.toBeNull();
  });
});

it.each<[string, object]>([
  ['hanya istri yang dijawab', { urutanWafat: [], kelompokDijawab: { PW: ['pasangan'] } }],
  ['anak wafat sesudahnya, keluarganya belum ditanya', { kelompokDijawab: { PW: LENGKAP } }],
])('kasus lama setengah terisi (%s) tetap belum lengkap, tetapi Hasil bisa dibuka lewat alamat', (_, ubah) => {
  const kasus = berkas(ubah);
  expect(kasusLengkap(kasus)).toBe(false);   // lanjutkan, pengingat, tautan
  expect(langkahTerjauh(kasus)).toBe(3);
  expect(ringkasKasus(kasus)).toMatchObject({ lengkap: false, keterangan: t('hitung.data_belum_lengkap') });
  expect(bolehDiHasil(kasus)).toBe(true);
});

it('tanda penyebab wafat lama pada kerabat almarhum berikutnya tidak dijawabkan "tidak ada" untuknya (F2)', () => {
  const dibunuh = berkas({ kelompokDijawab: { PW: LENGKAP, ALI: LENGKAP } }, [{ ...p('HADI', 'L', { idAyah: 'ALI' }), membunuhPewaris: true } as ReturnType<typeof p>]);
  expect(dibunuh.jawaban).toMatchObject({ 'sebab:PW': 'ada' });
  expect(dibunuh.jawaban).not.toHaveProperty('sebab:ALI');
});

it('tidak menagih menambah orang yang sudah tercatat di kartu lain (F3)', () => {
  // SITI wafat sesudah ALI: suaminya dan anak-anaknya sudah tercatat di kartu almarhum pertama.
  const kasus = berkas({ urutanWafat: ['ALI', 'SITI'], kelompokDijawab: { PW: LENGKAP, ALI: LENGKAP, SITI: LENGKAP } });
  expect(kasus.urutanWafat).toEqual(['ALI', 'SITI']);
  const ditagih = semua(kasus).filter(satu => satu.bentuk === 'orang' && !satu.orang.length && satu.kurang !== null && kasus.jawaban?.[satu.id]);
  expect(ditagih.map(satu => satu.id)).toEqual([]);
});

it('jawaban hamil tidak disebar ke almarhum yang tak pernah ditanya (M1)', () => {
  // Janin istri EKO (cucu lewat anak perempuan) hanya dzawil arham: isian lama tak pernah menanyakannya.
  const kasus = berkas({ hamilDijawab: ['SITI', 'WIDA'] }, [p('WIDA', 'P')], [nikah('EKO', 'WIDA')]);
  expect(kasus.jawaban).toHaveProperty('hamil:PW:WIDA');
  expect(sesuaikanLama(kasus).jawaban).not.toHaveProperty('hamil:PW:WIDA');
  expect(sesuaikanLama(kasus).jawaban).toHaveProperty('hamil:PW:SITI');
});

it('janin ditunjukkan ke pertanyaan kehamilan ibunya (M6)', () => {
  const kasus = berkas({ urutanWafat: [], kelompokDijawab: { PW: LENGKAP }, hamilDijawab: ['SITI'] }, [p('JANIN', 'L', { idAyah: 'PW', idIbu: 'SITI', statusHidup: 'dalamKandungan' })]);
  expect(tempatOrang(kasus, 'JANIN')).toEqual({ idTanya: 'hamilLain:PW', milik: 'PW' });
});

it('mantan istri yang tidak pernah ditanyakan: kartunya ditagih lagi, janin yang tercatat tetap ada, dijawab lalu Hasil terbuka', () => {
  const lama = berkas({ urutanWafat: [], kelompokDijawab: { PW: LENGKAP }, hamilDijawab: ['SITI'] }, [p('JANIN', 'L', { idAyah: 'PW', idIbu: 'SITI', statusHidup: 'dalamKandungan' })]);
  // Seperti saat dibuka di layar Keluarga: tanda "dari luar" dilepas, jadi kelengkapannya ditagih.
  const { dariLuar: _lama, ...jawaban } = sesuaikanLama(lama).jawaban!;
  const dibuka: Kasus = { ...sesuaikanLama(lama), jawaban };
  const hamil = cari(dibuka, 'hamilLain:PW')!;
  expect(hamil.calon).toContain('PW');
  expect([nilaiPilihan(dibuka, hamil), hamil.kurang === null]).toEqual([undefined, false]);
  expect([dicentang(dibuka, hamil), dibuka.graf.orang['JANIN']?.statusHidup]).toEqual([['SITI'], 'dalamKandungan']);
  expect(bolehDiHasil(dibuka)).toBe(false);
  const dijawab = lengkapi(jawabPilihan(dibuka, hamil, 'ada'));
  expect([cari(dijawab, 'hamilLain:PW')!.kurang, dijawab.graf.orang['JANIN']?.statusHidup]).toEqual([null, 'dalamKandungan']);
  expect(bolehDiHasil(dijawab)).toBe(true);
});

it('MUAT isian yang belum selesai berhenti di langkah terjauh yang boleh (M4)', () => {
  const tanpaHarta = { ...berkas({ urutanWafat: [] }), jawaban: {}, tirkah: { kotor: 0n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
  expect(pengurangKeadaan(keadaanAwal(null, null), { jenis: 'MUAT', kasus: tanpaHarta })).toMatchObject({ layar: 'wizard', langkah: 2 });
});
