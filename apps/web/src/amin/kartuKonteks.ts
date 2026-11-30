// Kartu konteks: ringkasan halaman yang dikirim bersama pertanyaan (spec AMIN 3.2). Murni. Menerima rute + isi layar,
// menyerahkan KartuKonteks ke panel. Tidak pernah memuat nama orang yang diketik pengguna (sebutan = label peran) dan
// tidak memuat nominal harta.

import type { KartuKonteks, MadzhabKartu, RingkasKasus } from '@waris/data';
import type { Ruleset } from '@waris/engine';
import { jalankan } from '@waris/latihan';
import { fpb } from '@waris/math';
import { labelDari } from '../format';
import type { Kasus } from '../kasus';
import type { Rute } from '../rute';

/** Yang diketahui <Aplikasi/> tentang layar saat ini; sisanya dibaca dari rute. */
export interface IsiLayar {
  judul: string;
  /** Kasus yang sedang dilihat hasilnya (Hasil, contoh jadi, kasus dibagikan). */
  kasus?: Kasus;
  langkahTerbuka?: number;
  bagianMateri?: string;
}

const MADZHAB: Record<Ruleset, MadzhabKartu> = { syafii: 'SYF', hanbali: 'HNB', hanafi: 'HNF', maliki: 'MLK' };
const TEKS_SISA = 'sisa';

export function susunKartuKonteks(rute: Rute, layar: IsiLayar): KartuKonteks {
  const { judul } = layar;
  const ringkas = layar.kasus ? ringkasKasus(layar.kasus) : null;
  const langkah = layar.langkahTerbuka === undefined ? {} : { langkahTerbuka: layar.langkahTerbuka };
  switch (rute.halaman) {
    case 'kalkulator': return ringkas ? { halaman: 'hasil', judul, kasus: ringkas, ...langkah } : umum(rute, judul);
    case 'contoh': return ringkas ? { halaman: 'contoh', judul, kasus: ringkas } : umum(rute, judul);
    case 'dibagikan': return ringkas ? { halaman: 'dibagikan', judul, kasus: ringkas } : umum(rute, judul);
    case 'materi': return { halaman: 'materi', judul, slug: rute.slug, ...(layar.bagianMateri ? { bagian: layar.bagianMateri } : {}) };
    case 'glosarium': return { halaman: 'glosarium', judul, ...(rute.id ? { id: rute.id } : {}) };
    case 'rujukan': return { halaman: 'rujukan', judul, ...(rute.kode ? { id: rute.kode } : {}) };
    case 'faq': return { halaman: 'faq', judul, ...(rute.id ? { id: rute.id } : {}) };
    case 'tanya-jawab': return { halaman: 'tanya-jawab', judul, ...(rute.slug ? { id: rute.slug } : {}) };
    default: return umum(rute, judul);
  }
}

const umum = (rute: Rute, judul: string): KartuKonteks => ({ halaman: 'umum', judul, rute: rute.halaman });

/** Hanya hasil biasa yang OK; munasakhat, taqdir, gharqa, dan galat jatuh ke kartu umum (versi pertama, spec 1). */
export function ringkasKasus(kasus: Kasus): RingkasKasus | null {
  const tampil = jalankan(kasus);
  if (tampil.jenis !== 'biasa' || tampil.hasil.status !== 'OK') return null;
  const { statusOrang, tabel, jejak, ruleset } = tampil.hasil;
  const kelompok = new Map<string, RingkasKasus['ahliWaris'][number]>();
  for (const [id, status] of Object.entries(statusOrang)) {
    if (status.jenis === 'bukanAhliWaris' || kasus.graf.orang[id]?.penghubung) continue;
    const peran = labelDari(status);
    const bagian = status.jenis === 'ahliWaris' ? bagianDari(tabel.baris.find(baris => baris.anggota.includes(id))) : undefined;
    const kunci = `${peran}|${status.jenis}|${bagian ?? ''}`;
    const ada = kelompok.get(kunci);
    if (ada) ada.jumlah += 1;
    else kelompok.set(kunci, { peran, jumlah: 1, status: status.jenis === 'ahliWaris' ? 'mewarisi' : status.jenis, ...(bagian ? { bagian } : {}) });
  }
  return { madzhab: MADZHAB[ruleset], ahliWaris: [...kelompok.values()], refs: [...new Set(jejak.flatMap(langkah => langkah.refs))].sort() };
}

type BarisTabel = import('@waris/engine').TabelMasalah['baris'][number];
const bagianDari = (baris: BarisTabel | undefined): string | undefined => {
  if (!baris) return undefined;
  const fardh = baris.fardh ? teksPecahan(baris.fardh) : undefined;
  if (!baris.ashabah) return fardh;
  return fardh ? `${fardh} + ${TEKS_SISA}` : TEKS_SISA;
};
const teksPecahan = ({ n, d }: { n: bigint; d: bigint }): string => { const faktor = n === 0n ? d : fpb(n, d); return `${n / faktor}/${d / faktor}`; };

/** Penanda kasus yang sedang dilihat; kosong untuk halaman tanpa kasus. */
export const idKasus = (rute: Rute): string =>
  rute.halaman === 'kalkulator' ? rute.kasus?.id ?? '' : rute.halaman === 'dibagikan' ? rute.slug : rute.halaman === 'contoh' ? `${rute.slug}/${rute.indeks}` : '';
