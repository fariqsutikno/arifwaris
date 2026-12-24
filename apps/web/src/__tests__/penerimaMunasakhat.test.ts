import { expect, it } from 'vitest';
import { lengkapiPenerimaMunasakhat } from '../hasil/penerimaMunasakhat';

// PRK-002 / T296: khuntsa, janin, dan mafqud diberi keterangan di daftar penerima.
it('penerima khuntsa, janin, mafqud diberi keterangan', () => {
  const orang = (id: string, tambahan: object) => [id, { id, jenisKelamin: 'L', statusHidup: 'hidup', agama: 'islam', ...tambahan }];
  const graf = { idPewaris: 'p', pernikahan: [], orang: Object.fromEntries([
    orang('k', { khuntsa: 'diharapkanJelas' }), orang('j', { statusHidup: 'dalamKandungan' }), orang('m', { statusHidup: 'mafqud' })]) };
  const ringkasan = { statusOrang: {}, penerima: ['k', 'j', 'm'].map(id => ({ id, nama: 'Anak', saham: 1 })) };
  const hasil = { daftarLangkah: [{ mayit: 'p', hasil: {} }], jejak: [], jamiah: 3 };
  const nama = lengkapiPenerimaMunasakhat(ringkasan as never, graf as never, hasil as never).penerima.map(o => o.nama);
  expect(nama).toEqual(['Anak (belum jelas kelaminnya)', 'Anak (masih dalam kandungan)', 'Anak (hilang, belum diketahui kabarnya)']);
});
