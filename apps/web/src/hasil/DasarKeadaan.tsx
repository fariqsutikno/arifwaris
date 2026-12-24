// Dasar hukum untuk hasil haml, mafqud, khuntsa, dan gharqa: rujukan KB yang sama dengan "Kenapa begitu?" di kasus biasa.
// Kode dari KB bab 13a–13d (tabel Dasar dan Rujukan); satu daftar per jenis supaya tinjauan syariah mudah mencocokkan.

import type { RingkasanHasil } from './ringkasan';
import { Dalil } from '../layar/Penjelasan';
import { t } from '../terjemah';

const RUJUKAN_HAML = ['R13-1', 'R13-2', 'R13-4']; // syarat janin mewarisi, tanda hidup, kelas ahli waris + al-aqall
const RUJUKAN_MAFQUD = ['R13-6', 'R13-7', 'R13-8']; // masa tunggu, harta untuk ahli waris saat vonis, diambil yang terburuk
const RUJUKAN_KHUNTSA = ['R13-9']; // yang yakin diberikan, yang meragukan ditahan
const RUJUKAN_GHARQA = ['R13-10']; // tidak saling mewarisi, keadaan 5 ditunggu

export function kodeDasarKeadaan(ringkasan: RingkasanHasil): string[] {
  const jenis = new Set(ringkasan.taqdir?.sumber.map(sumber => sumber.jenis));
  return [
    ...(jenis.has('haml') ? RUJUKAN_HAML : []),
    ...(jenis.has('mafqud') ? RUJUKAN_MAFQUD : []),
    ...(jenis.has('khuntsa') ? RUJUKAN_KHUNTSA : []),
    ...(ringkasan.gharqa ? RUJUKAN_GHARQA : []),
  ];
}

export function DasarKeadaan({ ringkasan }: { ringkasan: RingkasanHasil }) {
  const daftarKode = kodeDasarKeadaan(ringkasan);
  if (daftarKode.length === 0) return null;
  return <details className="kenapa-langkah"><summary>{t('hasil.dasar_hukum')}</summary><Dalil daftarKode={daftarKode} /></details>;
}
