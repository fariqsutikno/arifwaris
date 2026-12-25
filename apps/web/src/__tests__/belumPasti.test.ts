import { describe, expect, it } from 'vitest';
import { bisaDihitungDenganKemungkinan, daftarBelumPasti } from '../belumPasti';
import { keluargaKarto, tambah } from './fixtures/kanvas';

describe('belumPasti (spec kanvas 7.1)', () => {
  it('ibu Karto belum tahu → satu hal keadaan dengan milik = PEWARIS; engine butuh kepastian dulu, jadi tidak bisa dihitung dengan kemungkinan', () => {
    const { kasus: dasar } = keluargaKarto();
    const { kasus, id: ibu } = tambah(dasar, 'PEWARIS', 'IBU', { statusHidup: 'tidakDiketahui' });
    expect(daftarBelumPasti(kasus)).toEqual([{ orang: ibu, milik: 'PEWARIS' }]);
    expect(bisaDihitungDenganKemungkinan(kasus)).toBe(false);
  });

});
