// Pohon kecil keadaan keluarga saat satu almarhum wafat (spec kanvas 7.3, keputusan P4 rencana 4): subgraf berisi
// almarhum, orang tua, pasangan, dan anak-anaknya, digambar dengan tata letak dan kotak pohon isian, selebar kartu babak.

import type { GrafKeluarga, IdOrang } from '@waris/engine';
import { tataPohon } from '../../isian/pohon/tata';
import { kapital, lambangDari, tampilkan } from '../../isian/sebutan';
import { Bagan, KotakOrang, ukurKotak, type Bentuk, type IsiKotak } from '../keluarga/PohonKeluarga';
import { keadaanSaat, type BabakKisah } from '../../kisah';
import type { Kasus } from '../../kasus';
import { buatSebutSimpul } from '../../checklist';
import { keteranganMeninggal, tahunWafat, type WaktuMeninggal } from '../../penandaMeninggal';
import { kelompokBersama } from '../../isian/waktuWafat';

const BENTUK_KECIL: Bentuk = { lebar: 122, ruang: 104, lambangSebaris: 24 };
/** Lebih lebar dari kartu babak: keturunan disusun ke bawah. */
const LEBAR_MAKS_KECIL = 430;

export function PohonKecil({ kasus, babak }: { kasus: Kasus; babak: BabakKisah }) {
  const graf = subgraf(kasus, babak);
  // Sebutan sama dengan pohon isian (dari sudut almarhum pemilik harta); sudut "kamu" hanya di kalimat kisah.
  const sebut = buatSebutSimpul(kasus.graf);
  const isi = (id: IdOrang): IsiKotak => {
    const keadaan = keadaanSaat(kasus, id, babak.idMayit);
    const warna = id === babak.idMayit ? 'almarhum' : keadaan === 'mati' ? 'wafat' : keadaan === 'tahu' ? 'belum-pasti' : graf.orang[id]!.penghubung ? 'belum' : 'tidak-dapat';
    const { judul, asal } = graf.orang[id]!.penghubung ? { judul: kapital(sebut(id)), asal: '' } : tampilkan(kasus, id);
    return { warna, judul, hubungan: asal, keadaan: keadaan === 'mati' ? keteranganMeninggal(waktuDiBabak(kasus, babak.idMayit, id), tahunWafat(kasus, id)) : '' };
  };
  const ukuran = ukurKotak(Object.keys(graf.orang).map(id => {
    const { judul, hubungan, keadaan } = isi(id);
    return { judul, kecil: [hubungan, keadaan].filter(Boolean) };
  }), BENTUK_KECIL);
  return (
    <div className="pohon-baru pohon-hasil">
      <Bagan tata={tataPohon(graf, ukuran, LEBAR_MAKS_KECIL)} sempit kotak={id => <KotakOrang id={id} kelamin={lambangDari(graf.orang[id]!)} isi={isi(id)} saatPilih={undefined}
        atribut={{ role: 'group', 'aria-label': isi(id).judul }} />} />
    </div>
  );
}

function waktuDiBabak(kasus: Kasus, idMayit: IdOrang, id: IdOrang): WaktuMeninggal {
  const kelompok = kelompokBersama(kasus, idMayit, id);
  if (!kelompok) return 'lebihDulu';
  return kelompok.keadaan === 'serentak' ? 'bersamaan' : 'urutanLupa';
}

function subgraf(kasus: Kasus, babak: BabakKisah): GrafKeluarga {
  const ids = new Set<IdOrang>([babak.idMayit, ...babak.pasangan, ...babak.anak, ...babak.orangTua, ...babak.sudahTiada, ...babak.belumPasti]);
  const orang = Object.fromEntries([...ids].map(id => {
    const { idAyah, idIbu, ...inti } = kasus.graf.orang[id]!;
    return [id, { ...inti, ...(idAyah && ids.has(idAyah) ? { idAyah } : {}), ...(idIbu && ids.has(idIbu) ? { idIbu } : {}) }];
  }));
  return { idPewaris: babak.idMayit, orang,
    pernikahan: kasus.graf.pernikahan.filter(nikah => ids.has(nikah.idSuami) && ids.has(nikah.idIstri)) };
}
