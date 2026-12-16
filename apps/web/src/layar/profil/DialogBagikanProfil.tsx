// Dialog Bagikan profil (spec 2026-12-13 §9.4, mockup `gambarBagikan`). Pribadi: ajakan + persetujuan + Jadikan publik. Publik: kartu
// ringkasan, kolom tautan, Salin tautan (Web Share di HP bila ada). Menerima: sesi, repo, profil, ringkasan 15 bab; menyerahkan profil baru
// lewat `saatBerubah`. XP tidak ada di kartu: profil_publik tidak mengirim XP (§9.5), jadi XP menunggu kartu WhatsApp (T8).

import { useState } from 'react';
import { JUMLAH_MODUL } from '@waris/content';
import type { Profil, Sesi } from '@waris/data';
import { aturProfilPublik, GALAT_TANPA_NAMA_PENGGUNA } from '../../akun/profilPublik';
import type { RepoAkun } from '../../akun/sinkron';
import { alamatProfilPublik } from '../../domainPublik';
import { t } from '../../terjemah';
import { DialogInfo } from '../../ui/DialogInfo';
import { Ikon } from '../../ui/Ikon';
import type { BabRingkas } from '../latihanSoal/penguasaanPerangkat';
import { WARNA_TINGKAT } from './BagianPenguasaan';
import { identitasPemilik, inisialDari, namaPeran } from './KepalaProfil';
import { PersetujuanPublik } from './PersetujuanPublik';

const TINGKAT_MAHIR = 3;
interface Props { sesi: Sesi; repo: RepoAkun; profil: Profil; ringkasan: readonly BabRingkas[]; soalSelesai: number; saatTutup: () => void; saatBerubah: (baru: Profil) => void }

export function DialogBagikanProfil({ sesi, repo, profil, ringkasan, soalSelesai, saatTutup, saatBerubah }: Props) {
  const [setuju, setSetuju] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [bekerja, setBekerja] = useState(false);
  const [tersalin, setTersalin] = useState(false);
  const alamat = profil.namaPengguna ? alamatProfilPublik(profil.namaPengguna) : '';

  const jadikanPublik = async () => {
    if (!setuju) return setGalat(t('profil.publik_setuju_wajib'));
    setBekerja(true);
    try { saatBerubah(await aturProfilPublik(repo, profil, true)); setGalat(null); }
    catch (kesalahan) { setGalat(kesalahan instanceof Error && kesalahan.message === GALAT_TANPA_NAMA_PENGGUNA ? t('profil.publik_perlu_nama') : t('profil.publik_gagal')); }
    finally { setBekerja(false); }
  };
  const salin = async () => {
    const kasar = window.matchMedia?.('(pointer: coarse)').matches && typeof navigator.share === 'function';
    try {
      if (kasar) await navigator.share({ url: alamat }); else await navigator.clipboard.writeText(alamat);
      setTersalin(true);
    } catch { setTersalin(false); }
  };

  const identitas = identitasPemilik(sesi, profil);
  const peranInstitusi = [identitas.peran ? namaPeran(identitas.peran) : null, identitas.institusi].filter(Boolean).join(t('profil.peran_di'));
  return (
    <DialogInfo judul={t('profil.bagikan_profil')} saatTutup={saatTutup}>
      {profil.publik ? (
        <>
          <p className="ls-sub">{t('profil.bagikan_kartu_ket')}</p>
          <div className="pf-kartu-bagi">
            <div className="pf-kb-atas"><span className="pf-avatar pf-avatar-kecil" aria-hidden="true">{identitas.foto ? <img src={identitas.foto} alt="" referrerPolicy="no-referrer" /> : inisialDari(identitas.nama)}</span>
              <div><b>{identitas.nama}</b><span>{peranInstitusi || `@${profil.namaPengguna}`}</span></div></div>
            <div className="pf-kb-peta" role="img" aria-label={t('profil.kartu_peta_aria', { jumlah: JUMLAH_MODUL })}>
              {ringkasan.map(bab => <i key={bab.modul} style={{ background: WARNA_TINGKAT[bab.tingkat] }} />)}</div>
            <dl><div><dt>{t('profil.kartu_bab_mahir')}</dt><dd>{ringkasan.filter(bab => bab.tingkat >= TINGKAT_MAHIR).length}/{JUMLAH_MODUL}</dd></div>
              <div><dt>{t('profil.kartu_soal_selesai')}</dt><dd>{soalSelesai}</dd></div></dl>
          </div>
          <input className="pf-tautan-profil" readOnly value={alamat} aria-label={t('profil.tautan_profil')} onFocus={event => event.currentTarget.select()} />
          {tersalin && <p role="status" className="ls-sub"><Ikon nama="benar" ukuran={14} /> {t('bagikan.tersalin')}</p>}
        </>
      ) : (
        <>
          <p>{t('profil.bagikan_masih_pribadi')}</p>
          <PersetujuanPublik setuju={setuju} saatUbah={nilai => { setSetuju(nilai); setGalat(null); }} galat={galat} />
        </>
      )}
      <footer className="kaki-modal">
        <button type="button" className="aw-btn aw-btn-ghost aw-btn-sm" onClick={saatTutup}>{t('umum.batal')}</button>
        <span className="pengisi" />
        {profil.publik
          ? <button type="button" className="aw-btn aw-btn-primary aw-btn-sm" onClick={() => void salin()}>{t('bagikan.salin_tautan')}</button>
          : <button type="button" className="aw-btn aw-btn-primary aw-btn-sm" aria-busy={bekerja} onClick={() => void jadikanPublik()}>{t('profil.jadikan_publik')}</button>}
      </footer>
    </DialogInfo>
  );
}
