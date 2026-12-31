// Susunan keluarga soal ujian: pohon, layar penuh, dan keterangan satu orang. Sebelum dikirim pohon tidak menampilkan bagian siapa pun.

import { useMemo, useState } from 'react';
import { orangDalamKejadian, type IdOrang } from '@waris/engine';
import type { HasilOk } from '@waris/latihan';
import { Legenda } from '../../hasil/Legenda';
import { ModalOrang } from '../../hasil/ModalOrang';
import { PanelPohon } from '../../hasil/PanelPohon';
import { PohonHasil } from '../../hasil/PohonHasil';
import { PohonLayarPenuh } from '../../hasil/PohonLayarPenuh';
import { PenyediaSorot } from '../../hasil/sorot';
import { tahunWafat, waktuMeninggal } from '../../penandaMeninggal';
import { t } from '../../terjemah';
import { useBahasa } from '../../preferensi';
import { daftarBabDari } from '../Penjelasan';
import type { SoalUjianSiap } from './soalUjian';

export function PohonSoal({ soal, sedangMenebak }: { soal: SoalUjianSiap; sedangMenebak: boolean }) {
  const { kasus, tampil, ringkasan } = soal;
  const bahasa = useBahasa();
  const [orangDipilih, setOrangDipilih] = useState<IdOrang | null>(null);
  const [layarPenuh, setLayarPenuh] = useState(false);
  const daftarBab = useMemo(() => (sedangMenebak ? [] : daftarBabDari(kasus, tampil, bahasa, [])), [kasus, tampil, bahasa, sedangMenebak]);
  const sembunyiNominal = kasus.tirkah.kotor <= 0n;
  const pohon = (
    <PohonHasil graf={kasus.graf} ringkasan={ringkasan} urutanWafat={orangDalamKejadian(kasus.urutanWafat)} bentuk="sederhana" sedangMenebak={sedangMenebak}
      sembunyiNominal={sembunyiNominal} saatPilih={setOrangDipilih} tahunWafat={id => tahunWafat(kasus, id)} waktuMeninggal={id => waktuMeninggal(kasus, id)} />
  );
  return (
    <PenyediaSorot>
      <section className="ubin-h bento-s12 ubin-pohon-tabel" aria-labelledby="judul-pohon-ujian">
        <h2 id="judul-pohon-ujian">{t('hitung.pohon_keluarga')}</h2>
        <PanelPohon pohon={pohon} legenda={<Legenda />} saatLayarPenuh={() => setLayarPenuh(true)} />
      </section>
      {orangDipilih && (
        <ModalOrang id={orangDipilih} graf={kasus.graf} ringkasan={ringkasan} daftarBab={daftarBab} hasil={tampil.jenis === 'biasa' ? tampil.hasil as HasilOk : null}
          bentuk="sederhana" sedangMenebak={sedangMenebak} sembunyiNominal={sembunyiNominal} saatTutup={() => setOrangDipilih(null)} />
      )}
      {layarPenuh && <PohonLayarPenuh pohon={pohon} legenda={<Legenda />} saatTutup={() => setLayarPenuh(false)} />}
    </PenyediaSorot>
  );
}
