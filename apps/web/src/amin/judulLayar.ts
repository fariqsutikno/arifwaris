// Judul halaman untuk kartu konteks dan keterangan "AMIN melihat: …". Teks tampil, jadi lewat diksi.

import type { Rute } from '../rute';
import { cariPelajaran } from '../konten/sumber';
import { t } from '../terjemah';

export function judulLayar(rute: Rute, kasusTampil: boolean): string {
  switch (rute.halaman) {
    case 'beranda': return t('amin.judul_beranda');
    case 'kalkulator': return kasusTampil ? t('amin.judul_hasil') : t('amin.judul_lab');
    case 'belajar': return t('amin.judul_belajar');
    case 'materi': return cariPelajaran(rute.slug)?.judul ?? t('amin.judul_belajar');
    case 'contoh': return t('amin.judul_contoh');
    case 'dibagikan': return t('amin.judul_dibagikan');
    case 'glosarium': return t('umum.glosarium_faraidh');
    case 'rujukan': return t('umum.rujukan_faraidh');
    case 'faq': return t('umum.faq_faraidh');
    case 'tanya-jawab': return t('umum.tanya_jawab_kasus_waris');
    case 'riwayat': return t('amin.judul_riwayat');
    case 'peringkat': return t('amin.judul_peringkat');
    case 'tentang': return t('tentang.judul');
    case 'privasi': case 'syarat': return t('amin.judul_kebijakan');
    case 'amin': return t('amin.judul_amin');
    case 'latihan': return t('amin.judul_belajar');
    case 'pengaturan': return t('profil.pengaturan_akun');
    case 'profil': case 'profil-publik': return t('amin.judul_peringkat');
  }
}
