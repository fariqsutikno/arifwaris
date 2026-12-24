// Keluarga ekstrem untuk menguji pohon: dari yang besar tapi nyata sampai yang nyaris mustahil.
import type { GrafKeluarga, IdOrang, Orang } from '@waris/engine';
import { kasusBaru, type Kasus } from '../../../kasus';

interface Ukuran { istri: number; anakTiapIstri: number; cucuTiapAnak: number; cicitTiapCucu: number; saudara: number; keponakan: number; paman: number; sepupu: number; istriAyah: number; anakBeristriDua?: boolean }
const NAMA_L = ['Umar', 'Ali', 'Bilal', 'Hamzah', 'Zaid', 'Yusuf', 'Idris', 'Salman', 'Khalid', 'Harun', 'Ilyas', 'Musa'];
const NAMA_P = ['Fatimah', 'Khadijah', 'Zainab', 'Hafshah', 'Maryam', 'Ruqayyah', 'Asma', 'Safiyyah', 'Halimah', 'Sumayyah', 'Laila', 'Salma'];

/** Semua keluarga dibangun dari angka saja, jadi selalu sama tiap kali dibuka. */
export function keluargaEkstrem(u: Ukuran): { kasus: Kasus } {
  const awal = kasusBaru('L');
  const idPewaris = awal.graf.idPewaris;
  const orang: Record<IdOrang, Orang> = {};
  const pernikahan: GrafKeluarga['pernikahan'] = [];
  let [l, p] = [0, 0];
  const lahir = (id: IdOrang, kelamin: 'L' | 'P', asal: { idAyah?: IdOrang; idIbu?: IdOrang } = {}, wafat = false) => {
    const nama = kelamin === 'L' ? NAMA_L[l++ % NAMA_L.length]! : NAMA_P[p++ % NAMA_P.length]!;
    orang[id] = { id, jenisKelamin: kelamin, statusHidup: wafat ? 'wafat' : 'hidup', agama: 'islam', nama, ...asal } as Orang;
    return id;
  };
  const nikah = (idSuami: IdOrang, idIstri: IdOrang) => pernikahan.push({ idSuami, idIstri, status: 'utuh' });
  const jk = (n: number): 'L' | 'P' => (n % 2 ? 'P' : 'L');
  const kali = <T>(n: number, buat: (i: number) => T) => Array.from({ length: n }, (_, i) => buat(i));

  lahir('KA', 'L', {}, true); lahir('NA', 'P'); nikah('KA', 'NA'); lahir('KI', 'L', {}, true); lahir('NI', 'P'); nikah('KI', 'NI');
  lahir('A', 'L', { idAyah: 'KA', idIbu: 'NA' }, true); lahir('I', 'P', { idAyah: 'KI', idIbu: 'NI' }); nikah('A', 'I');
  orang[idPewaris] = { ...awal.graf.orang[idPewaris]!, idAyah: 'A', idIbu: 'I' };
  kali(u.istriAyah, i => nikah('A', lahir(`IA${i}`, 'P')));
  kali(u.saudara, i => { lahir(`B${i}`, jk(i), { idAyah: 'A', idIbu: i % 3 === 2 && u.istriAyah ? 'IA0' : 'I' }, i === 0); if (i < 2) kali(u.keponakan, j => lahir(`KP${i}${j}`, 'L', i % 2 ? { idIbu: `B${i}` } : { idAyah: `B${i}` })); });
  kali(u.paman, i => { lahir(`PM${i}`, 'L', { idAyah: 'KA', idIbu: 'NA' }, i === 0); if (i < 2) kali(u.sepupu, j => lahir(`SP${i}${j}`, 'L', { idAyah: `PM${i}` })); });
  kali(u.istri, i => {
    nikah(idPewaris, lahir(`S${i}`, 'P'));
    kali(u.anakTiapIstri, j => {
      const anak = lahir(`N${i}${j}`, jk(i + j), { idAyah: idPewaris, idIbu: `S${i}` }, j === 0 && i < 2);
      if (j >= 2 || !u.cucuTiapAnak) return;
      const laki = orang[anak]!.jenisKelamin === 'L';
      const pasangan = lahir(`M${i}${j}`, laki ? 'P' : 'L');
      if (laki) nikah(anak, pasangan); else nikah(pasangan, anak);
      if (laki && u.anakBeristriDua && i === 0) nikah(anak, lahir(`MM${i}${j}`, 'P'));
      kali(u.cucuTiapAnak, k => {
        const cucu = lahir(`C${i}${j}${k}`, jk(k), laki ? { idAyah: anak, idIbu: pasangan } : { idAyah: pasangan, idIbu: anak }, k === 0 && j === 0);
        if (k === 0) kali(u.cicitTiapCucu, c => lahir(`CC${i}${j}${k}${c}`, jk(c), { idAyah: cucu }));
      });
    });
  });
  return { kasus: { ...awal, graf: { ...awal.graf, orang, pernikahan } } };
}

export const EKSTREM: Array<{ nama: string; ukuran: Ukuran }> = [
  { nama: 'Besar tapi wajar', ukuran: { istri: 1, anakTiapIstri: 5, cucuTiapAnak: 3, cicitTiapCucu: 0, saudara: 3, keponakan: 0, paman: 2, sepupu: 0, istriAyah: 0 } },
  { nama: 'Dua istri, tiga generasi', ukuran: { istri: 2, anakTiapIstri: 4, cucuTiapAnak: 3, cicitTiapCucu: 2, saudara: 4, keponakan: 2, paman: 2, sepupu: 1, istriAyah: 1 } },
  { nama: 'Empat istri, ayah menikah lagi', ukuran: { istri: 4, anakTiapIstri: 3, cucuTiapAnak: 3, cicitTiapCucu: 1, saudara: 6, keponakan: 3, paman: 4, sepupu: 3, istriAyah: 2 } },
  { nama: 'Nyaris mustahil', ukuran: { istri: 4, anakTiapIstri: 6, cucuTiapAnak: 5, cicitTiapCucu: 3, saudara: 10, keponakan: 4, paman: 6, sepupu: 4, istriAyah: 3, anakBeristriDua: true } },
];
