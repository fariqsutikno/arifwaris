// Tujuan tautan di jawaban AMIN (daftar putih dari server) → alamat halaman, lewat pembuat tautan rute.ts.
// `izin-konteks` bukan halaman: klien menanganinya sebagai aksi, jadi tidak punya tautan.

import type { TujuanAmin } from '@waris/data';
import {
  TAUTAN_BERANDA, TAUTAN_KALKULATOR, tautanAmin, tautanBelajar, tautanFaq, tautanGlosarium, tautanLatihan, tautanPrivasi, tautanRiwayat,
  tautanRujukan, tautanTanyaJawab,
} from '../rute';
import { t } from '../terjemah';

export function tautanTujuan({ id, param }: TujuanAmin): string | null {
  switch (id) {
    case 'beranda': return TAUTAN_BERANDA;
    case 'lab': return TAUTAN_KALKULATOR;
    case 'riwayat': return tautanRiwayat();
    case 'latihan': return tautanLatihan();
    case 'materi': return param ? tautanBelajar(param) : null;
    case 'glosarium': return tautanGlosarium(param);
    case 'rujukan': return tautanRujukan(param);
    case 'faq': return tautanFaq(param);
    case 'tanya-jawab': return tautanTanyaJawab(param);
    case 'privasi': return tautanPrivasi();
    case 'amin': return tautanAmin();
    case 'izin-konteks': return null;
  }
}

export function labelTujuan({ id }: TujuanAmin): string {
  switch (id) {
    case 'beranda': return t('amin.tujuan_beranda');
    case 'lab': return t('amin.tujuan_lab');
    case 'riwayat': return t('amin.tujuan_riwayat');
    case 'latihan': return t('amin.tujuan_latihan');
    case 'materi': return t('amin.tujuan_materi');
    case 'glosarium': return t('amin.tujuan_glosarium');
    case 'rujukan': return t('amin.tujuan_rujukan');
    case 'faq': return t('amin.tujuan_faq');
    case 'tanya-jawab': return t('amin.tujuan_tanya_jawab');
    case 'privasi': return t('amin.tujuan_privasi');
    case 'amin': return t('amin.tujuan_amin');
    case 'izin-konteks': return t('amin.tujuan_izin_konteks');
  }
}
