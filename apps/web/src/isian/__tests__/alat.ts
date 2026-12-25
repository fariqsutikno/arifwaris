// Keluarga kecil untuk uji isian, dibangun lewat checklist seperti isian pengguna.
import type { IdOrang } from '@waris/engine';
import { buatSebutSimpul, ubahNama } from '../../checklist';
import { kasusBaru, type Kasus } from '../../kasus';
import { tambah } from '../../__tests__/fixtures/kanvas';

export { tambah };

export const beriNama = (kasus: Kasus, id: IdOrang, nama: string): Kasus =>
  ({ ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [id]: { ...ubahNama(kasus.graf, id, nama).orang[id]!, nama } } } });

export const labelKotak = (kasus: Kasus, id: IdOrang): string => buatSebutSimpul(kasus.graf)(id);

export function satuIstri() {
  const { kasus, id: istri } = tambah(kasusBaru('L'), 'PEWARIS', 'ISTRI');
  return { kasus, istri };
}

export function duaIstri() {
  const satu = satuIstri();
  const { kasus, id: istri2 } = tambah(satu.kasus, 'PEWARIS', 'ISTRI');
  return { kasus, istri1: satu.istri, istri2 };
}

/** Saudara seibu almarhum yang wafat belakangan; anaknya bukan ahli waris almarhum pertama. */
export function saudaraSeibuDenganJanin({ jumlahAnak, jumlahIstriHamil }: { jumlahAnak: number; jumlahIstriHamil: number }) {
  const saudara = tambah(kasusBaru('L'), 'PEWARIS', 'SAUDARA_SEIBU');
  let { kasus } = saudara;
  const tambahDari = (peran: 'ISTRI' | 'ANAK_LK', isian: Parameters<typeof tambah>[3] = {}): IdOrang => {
    const hasilTambah = tambah(kasus, saudara.id, peran, isian);
    kasus = hasilTambah.kasus;
    return hasilTambah.id;
  };
  const istri = Array.from({ length: jumlahIstriHamil }, () => tambahDari('ISTRI'));
  const anak = Array.from({ length: jumlahAnak }, () => tambahDari('ANAK_LK', { idIbu: istri[0]! }));
  const janin = istri.map(idIbu => tambahDari('ANAK_LK', { idIbu, statusHidup: 'dalamKandungan' }));
  return { kasus: { ...kasus, urutanWafat: [saudara.id] }, janin, anak };
}
