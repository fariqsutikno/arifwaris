// Tautan "Tambah kerabat dzawil arham": pilihan hubungan lalu dialognya. Menerima Kasus + pusat; menyerahkan graf baru.
// Dipakai isian per almarhum dan isian lama.

import { useState, type ReactNode } from 'react';
import type { GrafKeluarga, IdOrang } from '@waris/engine';
import { HUBUNGAN, HUBUNGAN_DZAWIL_ARHAM, type KunciHubungan } from '../../hubunganPohon';
import type { Kasus } from '../../kasus';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { DialogTambahHubungan } from '../wizard/DialogTambahHubungan';

interface Props {
  kasus: Kasus; idPusat: IdOrang; saatSelesai: (graf: GrafKeluarga) => void;
  /** Arahan bila perantaranya belum tercatat; `tutup` menutup dialognya. */
  petunjukKosong: (hubungan: KunciHubungan, tutup: () => void) => ReactNode;
}

export function TambahDzawilArham({ kasus, idPusat, saatSelesai, petunjukKosong }: Props) {
  const [daftarTerbuka, setDaftarTerbuka] = useState(false);
  const [hubungan, setHubungan] = useState<KunciHubungan | null>(null);
  return (
    <>
      <button type="button" className="aksi-teks" aria-expanded={daftarTerbuka} onClick={() => setDaftarTerbuka(buka => !buka)}>
        <Ikon nama="tambah" ukuran={15} />{t('hitung.kanvas.tambah_dzawil_arham')}
      </button>
      {daftarTerbuka && (
        <ul className="daftar-hubungan" aria-label={t('hitung.pohon.pilih_hubungan')}>
          {HUBUNGAN_DZAWIL_ARHAM.map(kunci => (
            <li key={kunci}><button type="button" className="tautan-teks" onClick={() => { setHubungan(kunci); setDaftarTerbuka(false); }}>{HUBUNGAN[kunci].label}</button></li>
          ))}
        </ul>
      )}
      {hubungan && (
        <DialogTambahHubungan kasus={kasus} idPusat={idPusat} hubungan={hubungan} namaOpsional saatBatal={() => setHubungan(null)}
          petunjukKosong={() => petunjukKosong(hubungan, () => setHubungan(null))} saatSelesai={graf => { saatSelesai(graf); setHubungan(null); }} />
      )}
    </>
  );
}
