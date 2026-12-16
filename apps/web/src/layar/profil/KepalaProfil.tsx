// Kepala profil pemilik (spec 2026-12-13 §9.1 butir 1, mockup `halamanProfil`): foto, nama lengkap, @nama pengguna + julukan, peran di
// institusi, bio, chip fakta (Level, Bergabung, status), aksi. Menerima: identitas + indeks level. Tidak memuat data sendiri.
// Dipakai pemilik (aksi: Bagikan, Edit, Lihat sebagai pengunjung) dan pengunjung (tanpa status dan aksi pemilik).

import type { ReactNode } from 'react';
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

/** Yang dibutuhkan kepala: sama untuk pemilik (dari sesi + profil) dan pengunjung (dari `profil_publik`). */
export interface IdentitasKepala {
  nama: string; namaPengguna: string | null; julukan?: string | null; peran: NonNullable<Profil['peran']> | null; institusi: string | null; bio: string | null;
  foto: string | null; bergabung: string | null;
}

export function identitasPemilik(sesi: Sesi, profil: Profil | null): IdentitasKepala {
  return {
    nama: profil?.namaLengkap?.trim() || sesi.nama?.trim() || profil?.namaTampilan || sesi.email, namaPengguna: profil?.namaPengguna ?? null,
    julukan: profil?.namaTampilan ?? null, peran: profil?.peran ?? null, institusi: profil?.institusi ?? null, bio: profil?.bio ?? null,
    foto: profil?.tampilkanAvatar && sesi.avatar ? sesi.avatar : null, bergabung: sesi.dibuatPada ?? null,
  };
}

/** `status` hanya diberikan untuk pemilik; pengunjung tidak melihat status. `aksi` = baris aksi (pemilik) atau tautan kembali (pratinjau). */
interface Props { identitas: IdentitasKepala; indeksLevel: number; status?: 'publik' | 'pribadi'; aksi?: ReactNode }

export function KepalaProfil({ identitas, indeksLevel, status, aksi }: Props) {
  const peranInstitusi = [identitas.peran ? namaPeran(identitas.peran) : null, identitas.institusi].filter(Boolean).join(t('profil.peran_di'));
  const sejak = identitas.bergabung ? new Date(identitas.bergabung) : null;
  return (
    <div className="pf-kepala">
      <span className="pf-avatar" aria-hidden="true">{identitas.foto ? <img src={identitas.foto} alt="" referrerPolicy="no-referrer" /> : inisialDari(identitas.nama)}</span>
      <div className="pf-identitas">
        <h1>{identitas.nama}</h1>
        <p className="pf-baris-nama">
          {identitas.namaPengguna && <span className="pf-handle" title={t('profil.nama_pengguna')}>@{identitas.namaPengguna}</span>}
          {identitas.julukan && <span className="pf-julukan" title={t('profil.julukan_tampil_di_papan')}><Ikon nama="piala" ukuran={15} />{identitas.julukan}</span>}
        </p>
        {peranInstitusi && <p className="pf-peran">{peranInstitusi}</p>}
        {identitas.bio && <p className="pf-bio">{identitas.bio}</p>}
      </div>
      <ul className="pf-fakta" aria-label={t('profil.tentang_profil')}>
        {indeksLevel >= 0 && <li><Ikon nama="target" ukuran={16} />{t('profil.level_kode', { kode: LEVEL_PELAJAR[indeksLevel]!.kode })}</li>}
        {sejak && !Number.isNaN(sejak.getTime()) && <li><Ikon nama="kalender" ukuran={16} />{t('profil.bergabung', { bulan: NAMA_BULAN()[sejak.getUTCMonth()]!, tahun: sejak.getUTCFullYear() })}</li>}
        {status && <li><Ikon nama={status === 'publik' ? 'kompas' : 'gembok'} ukuran={16} />{status === 'publik' ? t('profil.profil_publik') : t('profil.profil_pribadi')}</li>}
      </ul>
      {aksi && <div className="pf-aksi">{aksi}</div>}
    </div>
  );
}
