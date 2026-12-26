// Orang yang terhapus karena terputus tidak boleh tertinggal di `belumDiisi`: pembaca menolak seluruh berkas simpanan.
import { describe, expect, it } from 'vitest';
import { isi } from '../isian/__tests__/keluargaUji';
import { jawabLanjutan, pilihKeadaan } from '../keadaanBaris';
import { dariJson, keJson } from '../kasus';
import { isian, tambahOrang } from './fixtures/isian';

describe('simpanan sesudah kerabat terputus', () => {
  it('anak wafat belakangan diubah jadi hidup: istrinya yang belum diisi ikut bersih', () => {
    const anak = tambahOrang(isian({}), 'anak', 'ANAK_LK');
    const wafat = jawabLanjutan(pilihKeadaan(anak.kasus, anak.id, 'wafat', 'PEWARIS'), anak.id, 'PEWARIS', { jenis: 'wafat', waktu: 'sesudah' });
    const { kasus: denganIstri, id: istri } = isi(wafat, anak.id, 'ISTRI', 'wafat');
    expect(denganIstri.belumDiisi).toContain(istri);

    const hidup = pilihKeadaan(denganIstri, anak.id, 'hidup', 'PEWARIS');
    expect(hidup.graf.orang[istri]).toBeUndefined();
    expect(dariJson(keJson(hidup)).berhasil).toBe(true);
  });
});
