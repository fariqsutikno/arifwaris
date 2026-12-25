// Orang yang terhapus karena terputus tidak boleh tertinggal di `belumDiisi`: pembaca menolak seluruh berkas simpanan.
import { describe, expect, it } from 'vitest';
import { tambahBaris } from '../isianBagian';
import { jawabLanjutan, pilihKeadaan } from '../keadaanBaris';
import { dariJson, keJson } from '../kasus';
import { buatBagian } from '../kelompok';
import { isian, orangBaru, tambahOrang } from './fixtures/isian';

describe('simpanan sesudah kerabat terputus', () => {
  it('anak wafat belakangan diubah jadi hidup: istrinya yang belum diisi ikut bersih', () => {
    const anak = tambahOrang(isian({}), 'anak', 'ANAK_LK');
    const wafat = jawabLanjutan(pilihKeadaan(anak.kasus, anak.id, 'wafat', 'PEWARIS'), anak.id, 'PEWARIS', { jenis: 'wafat', waktu: 'sesudah' });
    const denganIstri = tambahBaris(wafat, buatBagian('pasangan', anak.id), 'ISTRI');
    const istri = orangBaru(wafat, denganIstri);
    expect(denganIstri.belumDiisi).toContain(istri);

    const hidup = pilihKeadaan(denganIstri, anak.id, 'hidup', 'PEWARIS');
    expect(hidup.graf.orang[istri]).toBeUndefined();
    expect(dariJson(keJson(hidup)).berhasil).toBe(true);
  });
});
