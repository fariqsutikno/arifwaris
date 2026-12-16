// Profil seperti yang dilihat pengunjung (spec 2026-12-13 §9.5): kepala, Rekor pribadi, Level + Kecakapan (tanpa tips), Penguasaan, Hasil
// soal hitung + Hari berlatih. Menerima: `ProfilPublik` (dari `profil_publik`, atau disusun dari data pemilik untuk pratinjau).
// Tanpa Minggu ini, Di sekitarmu, status, riwayat, atau data perangkat ini: ringkasan bab hanya dari rekap yang dikirim server.

import type { ReactNode } from 'react';
import type { ProfilPublik } from '@waris/data';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { gabungDenganServer } from '../latihanSoal/penguasaanAkun';
import { ringkasBabKosong } from '../latihanSoal/penguasaanPerangkat';
import { HasilPerTingkat, KalenderBerlatih } from './BagianHasil';
import { RekorPribadi } from './BagianMingguIni';
import { BagianPenguasaan } from './BagianPenguasaan';
import { DialogCaraNilai, KartuKecakapan } from './KartuKecakapan';
import { DialogInfoLevel, KartuLevel } from './KartuLevel';
import { KepalaProfil } from './KepalaProfil';
import { levelDariBab } from './profil';
import { useState } from 'react';

interface Props { data: ProfilPublik; hariIni: string; /** Baris aksi di kepala (mis. kembali ke tampilan pemilik). */ aksi?: ReactNode; /** Catatan di atas isi, untuk pratinjau pemilik. */ catatan?: string }

export function TampilanPengunjung({ data, hariIni, aksi, catatan }: Props) {
  const [dialog, setDialog] = useState<'level' | 'nilai' | null>(null);
  const ringkasan = gabungDenganServer(ringkasBabKosong(), data.rekap);
  const indeksLevel = levelDariBab(ringkasan);
  const adaIsi = data.rekap.perTingkat.some(isi => isi.mandiri + isi.petunjuk + isi.dibuka > 0);
  return (
    <main className="halaman-beranda halaman-latihan ls-halaman pf-halaman">
      <header className="hero-beranda ls-hero pf-hero">
        <KepalaProfil identitas={{ nama: data.namaLengkap?.trim() || `@${data.namaPengguna}`, namaPengguna: data.namaPengguna, peran: data.peran, institusi: data.institusi,
          bio: data.bio, foto: data.foto, bergabung: data.bergabung }} indeksLevel={indeksLevel} aksi={aksi} />
      </header>
      <div className="ls-isi">
        {catatan && <p className="ls-sub pf-catatan-pratinjau"><Ikon nama="mata" ukuran={15} /> {catatan}</p>}
        {adaIsi && (
          <>
            <section className="ls-bagian" aria-labelledby="pf-j-rekor">
              <div className="ls-kepala"><h2 id="pf-j-rekor">{t('profil.rekor_pribadi')}</h2></div>
              <RekorPribadi rekor={data.rekorPribadi} />
            </section>
            <section className="ls-bagian pf-dua">
              <div><div className="ls-kepala"><h2>{t('profil.level')}</h2><button type="button" className="ls-tautan" onClick={() => setDialog('level')}>{t('profil.cara_kerja_level')}</button></div>
                <KartuLevel indeksLevel={indeksLevel} ringkasan={ringkasan} /></div>
              <div><div className="ls-kepala"><h2>{t('profil.kecakapan')}</h2><button type="button" className="ls-tautan" onClick={() => setDialog('nilai')}>{t('profil.cara_menilai')}</button></div>
                <KartuKecakapan kecakapan={data.kecakapan} /></div>
            </section>
            <BagianPenguasaan ringkasan={ringkasan} rekor={data.rekap.rekor} pengunjung />
            <section className="ls-bagian pf-dua">
              <div><div className="ls-kepala"><h2>{t('profil.hasil_soal_hitung')}</h2></div><HasilPerTingkat perTingkat={data.rekap.perTingkat} /></div>
              <div><div className="ls-kepala"><h2>{t('profil.hari_berlatih')}</h2></div><KalenderBerlatih perHari={data.rekap.perHari} hariIni={hariIni} /></div>
            </section>
          </>
        )}
      </div>
      {dialog === 'level' && <DialogInfoLevel indeksLevel={indeksLevel} saatTutup={() => setDialog(null)} />}
      {dialog === 'nilai' && <DialogCaraNilai saatTutup={() => setDialog(null)} />}
    </main>
  );
}
