// Kepala profil pemilik (spec 2026-12-13 §9.1 butir 1, mockup `halamanProfil`): foto, nama lengkap, @nama pengguna + julukan, peran di
// institusi, bio, chip fakta (Level, Bergabung, status), aksi. Menerima: profil tersimpan + sesi + indeks level. Tidak memuat data sendiri.
// Aksi Bagikan profil, Lihat sebagai pengunjung, dan Jadikan publik menunggu T5 (persetujuan P7): tidak dirender di sini.

import type { Profil, Sesi } from '@waris/data';
import { LEVEL_PELAJAR } from '@waris/content';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';

export const namaPeran = (peran: NonNullable<Profil['peran']>): string => ({
  pelajar: t('profil.peran_pelajar'), mahasiswa: t('profil.peran_mahasiswa'), dosen: t('profil.peran_dosen'),
  praktisi_hukum: t('profil.peran_praktisi_hukum'), karyawan: t('profil.peran_karyawan'), lainnya: t('profil.peran_lainnya'),
})[peran];

const NAMA_BULAN = () => [t('profil.bulan_1'), t('profil.bulan_2'), t('profil.bulan_3'), t('profil.bulan_4'), t('profil.bulan_5'), t('profil.bulan_6'),
  t('profil.bulan_7'), t('profil.bulan_8'), t('profil.bulan_9'), t('profil.bulan_10'), t('profil.bulan_11'), t('profil.bulan_12')];

export function inisialDari(nama: string): string {
  const kata = nama.trim().split(/\s+/).filter(Boolean);
  return ((kata[0]?.[0] ?? '') + (kata.length > 1 ? kata.at(-1)![0]! : '')).toUpperCase() || '?';
}

interface Props { sesi: Sesi; profil: Profil | null; indeksLevel: number; saatEdit: () => void }

export function KepalaProfil({ sesi, profil, indeksLevel, saatEdit }: Props) {
  const nama = profil?.namaLengkap?.trim() || sesi.nama?.trim() || profil?.namaTampilan || sesi.email;
  const peranInstitusi = [profil?.peran ? namaPeran(profil.peran) : null, profil?.institusi].filter(Boolean).join(t('profil.peran_di'));
  const sejak = sesi.dibuatPada ? new Date(sesi.dibuatPada) : null;
  const foto = profil?.tampilkanAvatar && sesi.avatar ? sesi.avatar : null;
  return (
    <div className="pf-kepala">
      <span className="pf-avatar" aria-hidden="true">{foto ? <img src={foto} alt="" referrerPolicy="no-referrer" /> : inisialDari(nama)}</span>
      <div className="pf-identitas">
        <h1>{nama}</h1>
        <p className="pf-baris-nama">
          {profil?.namaPengguna && <span className="pf-handle" title={t('profil.nama_pengguna')}>@{profil.namaPengguna}</span>}
          {profil?.namaTampilan && <span className="pf-julukan" title={t('profil.julukan_tampil_di_papan')}><Ikon nama="piala" ukuran={15} />{profil.namaTampilan}</span>}
        </p>
        {peranInstitusi && <p className="pf-peran">{peranInstitusi}</p>}
        {profil?.bio && <p className="pf-bio">{profil.bio}</p>}
      </div>
      <ul className="pf-fakta" aria-label={t('profil.tentang_profil')}>
        {indeksLevel >= 0 && <li><Ikon nama="target" ukuran={16} />{t('profil.level_kode', { kode: LEVEL_PELAJAR[indeksLevel]!.kode })}</li>}
        {sejak && !Number.isNaN(sejak.getTime()) && <li><Ikon nama="kalender" ukuran={16} />{t('profil.bergabung', { bulan: NAMA_BULAN()[sejak.getUTCMonth()]!, tahun: sejak.getUTCFullYear() })}</li>}
        <li><Ikon nama="gembok" ukuran={16} />{t('profil.profil_pribadi')}</li>
      </ul>
      <div className="pf-aksi">
        <button type="button" className="ls-tautan-terang pf-aksi-teks" onClick={saatEdit}><Ikon nama="pensil" ukuran={15} />{t('profil.edit_profil')}</button>
      </div>
    </div>
  );
}
