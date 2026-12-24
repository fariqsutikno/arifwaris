// Daftar tautan yang sedang dibagikan pemilik, dibaca dari server: jalan keluar bila kasusnya sudah hilang dari perangkat
// (perangkat lain, penyimpanan dibersihkan). Tanpa tautan aktif atau gagal memuat, bagian ini tidak tampil sama sekali.

import { useEffect, useState } from 'react';
import type { RepositoriBagikan, TautanDibagikanSaya } from '@waris/data';
import { tandaiDibagikan } from '../bagikanLokal';
import { bacaRiwayat, waktuRelatif } from '../riwayat';
import { tautanBagikan } from '../rute';
import { t } from '../terjemah';
import { Ikon } from '../ui/Ikon';

export function DaftarTautanDibagikan({ repo }: { repo: RepositoriBagikan }) {
  const [daftar, setDaftar] = useState<TautanDibagikanSaya[]>([]);
  const [gagal, setGagal] = useState(false);
  useEffect(() => {
    let batal = false;
    repo.daftarMilikSaya().then(isi => { if (!batal) setDaftar(isi); }).catch(() => undefined);
    return () => { batal = true; };
  }, [repo]);

  const hentikan = async (tautan: TautanDibagikanSaya) => {
    setGagal(false);
    try {
      await repo.berhenti(tautan.idRiwayat);
      tandaiDibagikan(tautan.idRiwayat, false);
      setDaftar(lama => lama.filter(isi => isi.idRiwayat !== tautan.idRiwayat));
    } catch { setGagal(true); }
  };

  if (daftar.length === 0 && !gagal) return null;
  // Nama kasus hanya ada di perangkat pembuatnya; server menyimpan id riwayatnya saja.
  const judulKasus = new Map(bacaRiwayat().map(entri => [entri.id, entri.judul]));
  return (
    <>
      {daftar.map(tautan => (
        <div key={tautan.idRiwayat} className="baris-atur">
          <Ikon nama="tautan" ukuran={22} />
          <span className="teks-atur"><b>{judulKasus.get(tautan.idRiwayat) ?? t('profil.atur_tautan_tanpa_nama')}</b>
            <small>{tautan.akses === 'email' ? t('bagikan.akses_email') : t('bagikan.akses_tautan')} · {waktuRelatif(Date.parse(tautan.diubahPada), Date.now())}</small></span>
          <a className="aksi-atur" href={tautanBagikan(tautan.slug)}>{t('akun.tautan_buka')}</a>
          <button type="button" className="aksi-atur bahaya" onClick={() => void hentikan(tautan)}>{t('akun.tautan_hentikan')}</button>
        </div>
      ))}
      {gagal && <p role="alert" className="peringatan-isian">{t('akun.tautan_gagal_dihentikan')}</p>}
    </>
  );
}
