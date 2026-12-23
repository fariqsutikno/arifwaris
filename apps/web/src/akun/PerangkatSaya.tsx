// Daftar sesi masuk milik pengguna (perangkat). Multi-perangkat boleh (keputusan pemilik); di sini hanya lihat dan keluarkan.
// Gagal memuat = bagian ini tidak tampil, sama seperti daftar tautan bagikan.

import { useEffect, useState } from 'react';
import type { PerangkatMasuk, RepositoriPengguna } from '@waris/data';
import { waktuRelatif } from '../riwayat';
import { t } from '../terjemah';
import { DialogKonfirmasi } from '../ui/Dialog';
import { Ikon } from '../ui/Ikon';

/** null = minta keluarkan semua perangkat lain. */
type Permintaan = PerangkatMasuk | null;

export function DaftarPerangkat({ repo }: { repo: RepositoriPengguna }) {
  const [daftar, setDaftar] = useState<PerangkatMasuk[]>([]);
  const [diminta, setDiminta] = useState<Permintaan | undefined>(undefined);
  const [gagal, setGagal] = useState(false);
  const muat = async () => { try { setDaftar(await repo.bacaPerangkat()); } catch { /* gagal muat: bagian disembunyikan */ } };
  useEffect(() => { void muat(); }, [repo]);

  const keluarkan = async (perangkat: Permintaan) => {
    setDiminta(undefined);
    setGagal(false);
    try {
      if (perangkat) await repo.keluarkanPerangkat(perangkat.idSesi);
      else await repo.keluarkanPerangkatLain();
      await muat();
    } catch { setGagal(true); }
  };

  if (daftar.length === 0) return null;
  const sekarang = Date.now();
  return (
    <section className="kelompok-atur">
      <h2>{t('profil.perangkat_judul')}</h2>
      <ul className="kartu-atur">
        {daftar.map(perangkat => (
          <li key={perangkat.idSesi} className="baris-atur">
            <Ikon nama={/Android|iPhone/.test(perangkat.agenPengguna ?? '') ? 'ponsel' : 'laptop'} ukuran={22} />
            <span className="teks-atur"><b>{namaPerangkat(perangkat.agenPengguna)}</b>
              <small>{perangkat.perangkatIni ? t('profil.perangkat_ini') : t('profil.perangkat_aktif', { waktu: waktuRelatif(Date.parse(perangkat.aktifTerakhir), sekarang) })}</small></span>
            {!perangkat.perangkatIni && <button type="button" className="aksi-atur bahaya" onClick={() => setDiminta(perangkat)}>{t('profil.perangkat_keluarkan')}</button>}
          </li>
        ))}
      </ul>
      {daftar.filter(perangkat => !perangkat.perangkatIni).length > 1
        && <button type="button" className="aksi-atur bahaya" onClick={() => setDiminta(null)}>{t('profil.perangkat_keluarkan_lain')}</button>}
      {gagal && <p role="alert" className="peringatan-isian">{t('profil.perangkat_gagal')}</p>}
      {diminta !== undefined && (
        <DialogKonfirmasi judul={diminta ? t('profil.perangkat_keluarkan') : t('profil.perangkat_keluarkan_lain')}
          labelLanjut={t('profil.perangkat_keluarkan')} labelBatal={t('umum.batal')} saatBatal={() => setDiminta(undefined)} saatLanjut={() => void keluarkan(diminta)}>
          <p>{diminta ? t('profil.perangkat_konfirmasi', { nama: namaPerangkat(diminta.agenPengguna) }) : t('profil.perangkat_konfirmasi_lain')}</p>
        </DialogKonfirmasi>
      )}
    </section>
  );
}

// Urutan penting: Edge dan Opera juga menyebut "Chrome", Chrome juga menyebut "Safari", Android juga menyebut "Linux".
const PERAMBAN = [['Edg', 'Edge'], ['OPR', 'Opera'], ['SamsungBrowser', 'Samsung Internet'], ['Firefox', 'Firefox'], ['FxiOS', 'Firefox'], ['CriOS', 'Chrome'], ['Chrome', 'Chrome'], ['Safari', 'Safari']] as const;
const SISTEM = [['Android', 'Android'], ['iPhone', 'iPhone'], ['iPad', 'iPad'], ['Windows', 'Windows'], ['Mac OS', 'macOS'], ['Linux', 'Linux']] as const;

function namaPerangkat(agen: string | null): string {
  const peramban = PERAMBAN.find(([penanda]) => agen?.includes(penanda))?.[1];
  const sistem = SISTEM.find(([penanda]) => agen?.includes(penanda))?.[1];
  return peramban && sistem ? t('profil.perangkat_nama', { peramban, sistem }) : peramban ?? sistem ?? t('profil.perangkat_tak_dikenal');
}
