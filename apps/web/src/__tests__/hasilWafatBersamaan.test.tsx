// Layar Hasil untuk data kasus versi 5: wafat bersamaan (di rantai dan sebagai gharqa) dan penyebab wafat yang dipindah.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { GrafKeluarga, Orang } from '@waris/engine';
import { p } from '@waris/engine/fixtures/bab16';
import { bacaBerkasKasus, jalankan } from '@waris/latihan';
import { kasusLama, kasusMG1, kasusMG5 } from '../../../../packages/latihan/src/__tests__/fixtures/kasusV5';
import { ringkas } from '../hasil/ringkasan';
import { susunTeksRingkasan } from '../hasil/ringkasanTeks';
import { kasusBaru, type Kasus } from '../kasus';
import { Hasil } from '../layar/Hasil';
import { daftarBabDari } from '../layar/Penjelasan';
import { lengkapiPenerimaMunasakhat } from '../hasil/penerimaMunasakhat';
import { keTeksBiasa } from '@waris/explain';

afterEach(cleanup);

const tampilkan = (kasus: Kasus) => render(<Hasil kasus={kasus} idSesi="uji-wafat-bersamaan" tujuan="hitung" kirim={() => {}} />);

/** Fixture tanpa nama; diberi nama = idnya supaya baris di layar bisa dicocokkan dengan tabel KB 16. */
const bernama = (kasus: Kasus): Kasus => ({ ...kasus, graf: { ...kasus.graf,
  orang: Object.fromEntries(Object.entries(kasus.graf.orang).map(([id, orang]) => [id, { ...orang, nama: id }])) } });

/** Teks daftar "Siapa dapat berapa" milik satu orang. */
const barisPembagian = (nama: RegExp) => within(screen.getByRole('region', { name: 'Siapa dapat berapa?' }))
  .getAllByRole('listitem').find(butir => nama.test(butir.textContent ?? ''))?.textContent;

function bacaLama(teks: string): Kasus {
  const hasil = bacaBerkasKasus(teks);
  if (!hasil.berhasil) throw hasil.galat;
  return hasil.kasus;
}

const DIPERBARUI = /Hasil ini diperbarui/;

/** H dan saudaranya S wafat bersamaan; masing-masing hanya meninggalkan istri (1/4), sisanya keluar. */
function duaSaudaraBeristri(keadaan: 'serentak' | 'terlupakan' = 'serentak', tambahan: Orang[] = []): Kasus {
  const wafat = { statusHidup: 'wafat' as const };
  const graf: GrafKeluarga = {
    idPewaris: 'H',
    orang: Object.fromEntries([p('F', 'L', wafat), p('H', 'L', { ...wafat, idAyah: 'F' }), p('S', 'L', { ...wafat, idAyah: 'F' }), p('I', 'P'), p('J', 'P'), ...tambahan]
      .map(orang => [orang.id, { ...orang, nama: orang.id }])),
    pernikahan: [{ idSuami: 'H', idIstri: 'I', status: 'utuh' }, { idSuami: 'S', idIstri: 'J', status: 'utuh' }],
  };
  const harta = (kotor: bigint) => ({ kotor, tajhiz: 0n, hutang: 0n, wasiat: 0n });
  return { ...kasusBaru('L'), graf, tirkah: harta(4001n), gharqa: { anggota: ['H', 'S'], keadaan, tirkah: { S: harta(2400n) } } };
}

describe('Hasil: rincian orang di gharqa', () => {
  it('ibu yang mewarisi dua harta melihat dua baris yang bisa dibedakan, tanpa dobel titik dua', () => {
    const dasar = duaSaudaraBeristri('serentak', [p('M', 'P')]);
    for (const anak of ['H', 'S']) dasar.graf.orang[anak] = { ...dasar.graf.orang[anak]!, idIbu: 'M' };
    tampilkan(dasar);
    fireEvent.click(screen.getByRole('region', { name: 'Siapa dapat berapa?' }).querySelector('[data-orang="M"]')!);
    const baris = within(screen.getByRole('dialog')).getAllByRole('listitem').map(butir => butir.textContent ?? '');
    expect(baris.find(teks => /^Harta H\b[^:]*M[^:]*: \d+\//.test(teks))).toBeTruthy();
    expect(baris.find(teks => /^Harta S\b[^:]*M[^:]*: \d+\//.test(teks))).toBeTruthy();
  });
});

const kalimatKelompok = () => screen.queryAllByText(/wafat bersamaan, jadi|Urutan wafat .* tidak diketahui/).map(unsur => unsur.textContent);

describe('Hasil: wafat bersamaan', () => {
  it('MG1: WB 1/16, SB 5/8, WC 1/16, DC 1/4 (KB 16)', () => {
    tampilkan(bernama(kasusMG1()));
    expect(barisPembagian(/^\W*\w?WB/)).toMatch(/1\/16/);
    expect(barisPembagian(/SB \(/)).toMatch(/Rp 3\.00010\/16/);
    expect(barisPembagian(/^\W*\w?WC/)).toMatch(/1\/16/);
    expect(barisPembagian(/DC/)).toMatch(/1\/4/);
  });

  it('MG5: dua harta; harta C menyebut WC 7/24 dan SB 17/24', () => {
    tampilkan(bernama(kasusMG5()));
    const [hartaB, hartaC] = screen.getAllByRole('table');
    expect(hartaB!.textContent).toMatch(/Harta B.*Saham8/);
    expect(hartaC!.textContent).toMatch(/Harta C.*Saham24/);
    expect(within(hartaC!).getByRole('row', { name: /WC/ }).textContent).toMatch(/7Rp 700$/);
    expect(within(hartaC!).getByRole('row', { name: /SB/ }).textContent).toMatch(/17Rp 1\.700$/);
  });

  it('MG1: urutan pembagian menyebut B dan C wafat bersamaan, sekali [R13-10]', () => {
    tampilkan(bernama(kasusMG1()));
    expect(kalimatKelompok()).toEqual(['B (Anak laki-laki) dan C (Anak laki-laki) wafat bersamaan, jadi tidak saling mewarisi.']);
    expect(within(screen.getByRole('region', { name: 'Urutan pembagian' })).getByText(/wafat bersamaan, jadi/)).toBeTruthy();
  });

  it('urutan B dan C tidak diketahui: tidak saling mewarisi', () => {
    tampilkan({ ...bernama(kasusMG1()), urutanWafat: [{ anggota: ['B', 'C'], keadaan: 'tidakDiketahui' }] });
    expect(kalimatKelompok()).toEqual(['Urutan wafat B (Anak laki-laki) dan C (Anak laki-laki) tidak diketahui, jadi tidak saling mewarisi.']);
  });

  it('MG5: DC disebut wafat sebelum dibagi, bukan bagian dari yang wafat bersamaan', () => {
    const kasus = bernama(kasusMG5());
    tampilkan(kasus);
    const jenisKasus = screen.getByRole('region', { name: 'Kasus ini termasuk apa?' });
    expect(jenisKasus.textContent).toMatch(/MayitB · CWafat sebelum dibagiDC/);
    expect(jenisKasus.textContent).toMatch(/2 harta, terpisah/);
    expect(screen.getByText('3 mayit')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Pembagian harta B dan C');
    const teks = susunTeksRingkasan(ringkas(kasus, jalankan(kasus)), kasus, { sembunyiNominal: false, bentuk: 'sederhana' });
    expect(teks).toMatch(/DC wafat sebelum harta dibagi/);
  });

  it('gharqa dengan taqdir: sisa yang keluar tetap baris sendiri [R09-9]', () => {
    const kasus = duaSaudaraBeristri('serentak', [p('M', 'P', { statusHidup: 'mafqud' })]);
    const ringkasan = ringkas(kasus, jalankan(kasus));
    expect(ringkasan.daftarSisaKeluar.map(({ id, nominal }) => ({ id, nominal }))).toEqual([
      { id: 'sisaKeluar:H', nominal: 3000n }, { id: 'sisaKeluar:S', nominal: 1800n }]);
    expect(ringkasan.sisaPembulatan).toBe(1n);
  });

  it('gharqa ditahan: sisa yang keluar tampil di tiap kemungkinan urutan [R09-9][R13-10]', () => {
    tampilkan(duaSaudaraBeristri('terlupakan'));
    const kemungkinan = screen.getByRole('region', { name: /kemungkinan urutan/i });
    expect(within(kemungkinan).getByRole('row', { name: /dari H/ }).textContent).toMatch(/Rp 0Rp 4\.350$/);
    expect(within(kemungkinan).getByRole('row', { name: /dari S/ }).textContent).toMatch(/Rp 4\.050Rp 0$/);
    // Tabel per harta di tiap kemungkinan juga memuatnya.
    expect(screen.getAllByRole('row', { name: /baitul mal/i }).length).toBeGreaterThan(2);
  });

  it('MG2 terlupakan di tengah rantai: alasan tampil, bukan layar kosong', () => {
    tampilkan({ ...kasusMG1(), urutanWafat: [{ anggota: ['B', 'C'], keadaan: 'terlupakan' }] });
    expect(screen.getByRole('alert').querySelector('p')!.textContent).toBe(
      'Belum bisa dihitung di aplikasi ini: urutan wafatnya pernah diketahui lalu terlupa, dan yang wafat lebih dari satu rombongan.');
  });

  it('gharqa: sisa yang keluar tampil sendiri, selisih pembulatan hanya selisih pembulatan [R09-9]', () => {
    const kasus = duaSaudaraBeristri();

    const ringkasan = ringkas(kasus, jalankan(kasus));
    expect(ringkasan.daftarSisaKeluar.map(({ id, nominal, keterangan }) => ({ id, nominal, keterangan }))).toEqual([
      { id: 'sisaKeluar:H', nominal: 3000n, keterangan: 'Untuk dzawil arham bila ada; bila tidak, ke baitul mal · dari H' },
      { id: 'sisaKeluar:S', nominal: 1800n, keterangan: 'Untuk dzawil arham bila ada; bila tidak, ke baitul mal · dari S' }]);
    expect(ringkasan.sisaPembulatan).toBe(1n);

    tampilkan(kasus);
    expect(barisPembagian(/dari H/)).toMatch(/Rp 3\.000/);
    expect(barisPembagian(/dari S/)).toMatch(/Rp 1\.800/);
    // Pecahan dari harta asalnya, bukan perbandingan rupiah terhadap total tirkah.
    expect(barisPembagian(/dari H/)).toMatch(/3\/4 dari harta H/);
    const [hartaH] = screen.getAllByRole('table');
    expect(within(hartaH!).getByRole('row', { name: /baitul mal/i }).textContent).toMatch(/3Rp 3\.000$/);
  });
});

const mg4 = (): Kasus => ({ ...bernama(kasusMG1()), urutanWafat: [{ anggota: ['B', 'C'], keadaan: 'serentak' }, 'DC'] });
const mg3 = (): Kasus => ({ ...bernama(kasusMG1()), madzhab: 'hanbali', urutanWafat: [{ anggota: ['B', 'C'], keadaan: 'tidakDiketahui' }] });

describe('Hasil: tilad–tharif [HNB] di tengah rantai [R13-19]', () => {
  it('MG3: WB 11/128, SB 77/128, WC 1/16, DC 1/4 (KB 16), saling mewarisi', () => {
    tampilkan(mg3());
    expect(barisPembagian(/^\W*\w?WB/)).toMatch(/11\/128/);
    expect(barisPembagian(/SB \(/)).toMatch(/77\/128/);
    expect(barisPembagian(/^\W*\w?WC/)).toMatch(/1\/16/);
    expect(barisPembagian(/DC/)).toMatch(/1\/4/);
    expect(kalimatKelompok()).toEqual(['Urutan wafat B (Anak laki-laki) dan C (Anak laki-laki) tidak diketahui.']);
    expect(document.body.textContent).not.toMatch(/tidak saling mewarisi/);
  });

  it('MG3: mas\'alah C 64 memuat bagian lewat B (tharif)', () => {
    tampilkan(mg3());
    const urutan = screen.getByRole('region', { name: 'Urutan pembagian' });
    fireEvent.click(within(urutan).getByRole('button', { name: /^C \(/ }));
    expect(within(urutan).getByRole('row', { name: /WB/ }).textContent).toMatch(/lewat bagian B.*Rp 112/);
    expect(within(urutan).getByRole('row', { name: /SB/ }).textContent).toMatch(/lewat bagian B.*Rp 787/);
    expect(within(urutan).getByRole('row', { name: /DC/ }).textContent).toMatch(/Rp 1\.200/);
  });

  it.each([['MG1', () => bernama(kasusMG1())], ['MG3', mg3], ['MG4', mg4]] as const)(
    '%s: tabel kitab dan Langkah demi langkah tersusun', (_, kasus) => {
      tampilkan(kasus());
      expect(document.querySelector('.tabel-munasakhat')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
      expect(screen.getByRole('dialog', { name: 'Langkah demi langkah' })).toBeTruthy();
    });
});

describe('Hasil: urutan dan penjelasan sekelompok [R13-10]', () => {
  it.each([['MG1', () => bernama(kasusMG1())], ['MG3', mg3]] as const)('%s: rute memberi B dan C satu nomor, tanpa panah', (_, kasus) => {
    tampilkan(kasus());
    const rute = screen.getByRole('region', { name: 'Urutan pembagian' }).querySelector('.rute-munasakhat')!.textContent;
    expect(rute).toMatch(/^1\. .+→2\. B.+ dan C/);
    expect(rute).not.toMatch(/3\./);
  });

  it('MG1: modal C tidak bilang "berurutan", tiap baris menyebut mas\'alahnya', () => {
    const kasus = bernama(kasusMG1());
    const teks = daftarBabDari(kasus, jalankan(kasus)).flatMap(({ bab }) => bab.daftarBaris.map(keTeksBiasa)).join(' ');
    expect(teks).not.toMatch(/berurutan seperti itu/);
    tampilkan(kasus);
    fireEvent.click(within(screen.getByRole('region', { name: 'Siapa dapat berapa?' })).getByRole('button', { name: /WC/ }));
    const butir = within(screen.getByRole('dialog')).getAllByRole('listitem').map(satu => satu.textContent ?? '');
    expect(butir.some(satu => /^Bagian .*C.* diteruskan:/.test(satu))).toBe(true);
  });

  it('MG3: "terhalang" di modal C disebut pada mas\'alah tilad B [R13-19]', () => {
    tampilkan(mg3());
    fireEvent.click(within(screen.getByRole('region', { name: /sebelum dibagi/i })).getByRole('button', { name: /C \(/ }));
    const halang = within(screen.getByRole('dialog')).getAllByRole('listitem').map(satu => satu.textContent ?? '').filter(satu => /terhalang/i.test(satu));
    expect(halang.length).toBeGreaterThan(0);
    for (const satu of halang) expect(satu).toMatch(/mas'alah tilad/);
  });

  it('MG3: peran lain tiap penerima tidak terulang', () => {
    const kasus = mg3();
    const tampil = jalankan(kasus);
    if (tampil.jenis !== 'munasakhat' || tampil.hasil.status !== 'OK') throw new Error('bukan munasakhat OK');
    for (const { nama } of lengkapiPenerimaMunasakhat(ringkas(kasus, tampil), kasus.graf, tampil.hasil).penerima) {
      const peran = nama.match(/\((juga [^)]*)\)$/)?.[1]?.split('; ') ?? [];
      expect(new Set(peran).size).toBe(peran.length);
    }
  });
});

describe('teks bagikan: jumlahnya genap [R09-9]', () => {
  const rupiahBaris = (teks: string) => teks.split('\n').filter(baris => /^(•|Ditahan|Sisa pembulatan)/.test(baris))
    .reduce((jumlah, baris) => jumlah + Number(baris.match(/Rp ([\d.]+)$/)![1]!.replaceAll('.', '')), 0);
  it.each([['gharqa', () => duaSaudaraBeristri(), 6401], ['MG1', () => kasusMG1(), 4800]] as const)('%s', (_, kasus, total) => {
    const teks = susunTeksRingkasan(ringkas(kasus(), jalankan(kasus())), kasus(), { sembunyiNominal: false, bentuk: 'sederhana' });
    expect(rupiahBaris(teks)).toBe(total);
  });
  it('kasus biasa dengan sisa keluar: sisa jadi baris sendiri', () => {
    const dasar = duaSaudaraBeristri();
    const orang = Object.fromEntries(['H', 'I'].map(id => [id, dasar.graf.orang[id]!]));
    const { gharqa: _, ...tanpaGharqa } = dasar;
    const biasa: Kasus = { ...tanpaGharqa, graf: { idPewaris: 'H', orang, pernikahan: [dasar.graf.pernikahan[0]!] } };
    const teks = susunTeksRingkasan(ringkas(biasa, jalankan(biasa)), biasa, { sembunyiNominal: false, bentuk: 'sederhana' });
    expect(teks).toMatch(/• Sisa: dzawil arham \/ baitul mal: 3\/4 = Rp 3\.000/);
    expect(rupiahBaris(teks)).toBe(4001);
  });
});

describe('Hasil: keterangan angka yang diperbarui', () => {
  it('kasus lama bertanda pembunuh dengan lebih dari satu almarhum', () => {
    tampilkan(bacaLama(kasusLama()));
    expect(screen.getByText('Hasil ini diperbarui. Sebelumnya BADU dianggap terhalang dari semua almarhum.')).toBeTruthy();
  });

  it('nama lebih dari satu digabung', () => {
    const kasus = bacaLama(kasusLama());
    tampilkan({ ...kasus, penyebabWafat: { PW: ['BADU', 'DEDI'] } });
    expect(screen.getByText(/Sebelumnya BADU dan DEDI dianggap/)).toBeTruthy();
  });

  it('tanpa penyebabDipindah tidak ada keterangan', () => {
    const { penyebabDipindah: _, ...kasus } = bacaLama(kasusLama());
    tampilkan(kasus);
    expect(screen.queryByText(DIPERBARUI)).toBeNull();
  });
});
